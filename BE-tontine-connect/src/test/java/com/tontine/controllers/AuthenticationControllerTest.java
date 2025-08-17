package com.tontine.controllers;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.tontine.config.SecurityConfig;
import com.tontine.dao.LoginResponseDTO;
import com.tontine.dao.RegistrationDAO;
import com.tontine.models.ApplicationUser;
import com.tontine.services.AuthenticationService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.boot.autoconfigure.EnableAutoConfiguration;
import org.springframework.boot.autoconfigure.security.oauth2.client.servlet.OAuth2ClientAutoConfiguration;
import org.springframework.boot.autoconfigure.security.oauth2.resource.servlet.OAuth2ResourceServerAutoConfiguration;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtException;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.access.intercept.AuthorizationFilter;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders;

import java.util.stream.IntStream;
import java.util.stream.Stream;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(AuthenticationController.class)
@Import(SecurityConfig.class)
@AutoConfigureMockMvc(addFilters = true)
@EnableAutoConfiguration(exclude = {
        OAuth2ResourceServerAutoConfiguration.class,
        OAuth2ClientAutoConfiguration.class
})
class AuthenticationControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private AuthenticationService authenticationService;

    @MockBean
    private JwtDecoder jwtDecoder;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    @Qualifier("filterChain")
    private SecurityFilterChain securityFilterChain;

    private final String REGISTER_URL = "/auth/register";
    private final String LOGIN_URL = "/auth/login";

    // Configuration JWT
    private final String validToken = "Bearer valid.jwt.token";
    private final String expiredToken = "Bearer expired.jwt.token";

    @BeforeEach
    void setup() {
        // Configuration du JwtDecoder mocké
        when(jwtDecoder.decode(anyString()))
                .thenAnswer(inv -> {
                    String token = inv.getArgument(0);
                    if (token.equals(expiredToken.replace("Bearer ", ""))) {
                        throw new JwtException("Token expiré");
                    }
                    return Jwt.withTokenValue(token)
                            .header("alg", "HS256")
                            .claim("sub", "user")
                            .claim("scope", "ROLE_USER")
                            .build();
                });
    }



    // Tests d'inscription
    @Test
    void register_WithValidData_ShouldReturn200() throws Exception {
        RegistrationDAO validRequest = createValidRegistrationDAO();
        LoginResponseDTO mockResponse = new LoginResponseDTO(1L, "jwt.token");

        when(authenticationService.registerUser(any())).thenReturn(createMockUser());
        when(authenticationService.loginUser(anyString(), anyString())).thenReturn(mockResponse);

        mockMvc.perform(post(REGISTER_URL)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(validRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.userId", is(1)))
                .andExpect(jsonPath("$.token", is("jwt.token")));
    }

    @ParameterizedTest
    @MethodSource("invalidPasswordProvider")
    void register_WithInvalidPassword_ShouldReturn400(String password, String expectedMessage) throws Exception {
        RegistrationDAO request = createValidRegistrationDAO();
        request.setPassword(password);

        mockMvc.perform(post(REGISTER_URL)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message", containsString(expectedMessage)));
    }

    // Tests de connexion
    @Test
    void login_WithValidCredentials_ShouldReturn200() throws Exception {
        LoginResponseDTO mockResponse = new LoginResponseDTO(1L, "jwt.token");
        when(authenticationService.loginUser(anyString(), anyString())).thenReturn(mockResponse);

        mockMvc.perform(post(LOGIN_URL)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(createValidRegistrationDAO())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.userId", is(1)));
    }

    // Tests de sécurité
    @Test
    void accessProtectedResource_Unauthenticated_ShouldReturn401() throws Exception {
        mockMvc.perform(get("/api/protected"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void login_WithBruteForceAttempts_ShouldThrottleRequests() throws Exception {
        IntStream.range(0, 5).forEach(i -> {
            try {
                mockMvc.perform(post(LOGIN_URL)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(invalidCredentials())));
            } catch (Exception e) {
                throw new RuntimeException(e);
            }
        });

        mockMvc.perform(post(LOGIN_URL)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(invalidCredentials())))
                .andExpect(status().isTooManyRequests());
    }

    @Test
    void securityFilterChain_ShouldBeConfigured() {
        assertThat(securityFilterChain).isNotNull();
        assertThat(securityFilterChain.getFilters())
                .extracting("class")
                .contains(AuthorizationFilter.class);
    }

    @ParameterizedTest
    @MethodSource("provideInvalidTokens")
    void accessProtectedResource_WithInvalidTokens_ShouldReturn401(String token) throws Exception {
        mockMvc.perform(get("/api/protected")
                        .header(HttpHeaders.AUTHORIZATION, token))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void accessProtectedResource_WithExpiredJWT_ShouldReturn401() throws Exception {
        mockMvc.perform(get("/api/protected")
                        .header(HttpHeaders.AUTHORIZATION, expiredToken))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void endpoints_ShouldAllowCors() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders.options(REGISTER_URL)
                        .header("Access-Control-Request-Method", "POST")
                        .header("Origin", "https://frontend.com"))
                .andExpect(status().isOk())
                .andExpect(header().exists("Access-Control-Allow-Origin"));
    }

    @Test
    void sensitiveActions_RequireCsrfProtection() throws Exception {
        mockMvc.perform(post("/api/sensitive-action")
                        .with(csrf().useInvalidToken()))
                .andExpect(status().isForbidden());
    }

    // Méthodes utilitaires
    private static Stream<Arguments> invalidPasswordProvider() {
        return Stream.of(
                Arguments.of("short", "au moins 8 caractères"),
                Arguments.of("nouppercase123!", "une majuscule"),
                Arguments.of("NOSYMBOL123", "caractère spécial"),
                Arguments.of("lowercaseonly!", "un chiffre")
        );
    }

    private static Stream<String> provideInvalidTokens() {
        return Stream.of(
                "invalid.token",
                "Bearer ",
                "Bearer malformed.token",
                "Bearer invalid.signature"
        );
    }

    private RegistrationDAO invalidCredentials() {
        return new RegistrationDAO(
                "wrongUser",
                "wrongPass",
                "wrong@email.com",
                "+33600000000",
                null
        );
    }

    private RegistrationDAO createValidRegistrationDAO() {
        return new RegistrationDAO(
                "user123",
                "ValidPass123!",
                "user@example.com",
                "+33612345678",
                null
        );
    }

    private ApplicationUser createMockUser() {
        ApplicationUser user = new ApplicationUser();
        user.setUserId(1L);
        user.setUsername("testUser");
        return user;
    }
}