package com.tontine.services;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

import java.util.HashSet;
import java.util.Optional;
import java.util.Set;

import com.tontine.models.Role;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.tontine.dao.LoginResponseDTO;
import com.tontine.dao.RegistrationDAO;
import com.tontine.models.ApplicationUser;
import com.tontine.repository.RoleRepository;
import com.tontine.repository.UserRepository;

@ExtendWith(MockitoExtension.class)
class AuthenticationServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private RoleRepository roleRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private AuthenticationManager authenticationManager;

    @Mock
    private TokenService tokenService;

    @InjectMocks
    private AuthenticationService authenticationService;

    private RegistrationDAO validRegistrationDAO;
    private ApplicationUser sampleUser;

    @BeforeEach
    void setUp() {
        validRegistrationDAO = new RegistrationDAO(
                "newUser",
                "password",
                "new@email.com",
                "+33612345678",
                "profile.jpg"
        );


        sampleUser = new ApplicationUser();
        sampleUser.setUserId(1L);
        sampleUser.setUsername("newUser");
        sampleUser.setPassword("encodedPassword");

        Set<Role> roles = new HashSet<>();
        roles.add(new Role("USER"));
        sampleUser.setAuthorities(roles);
    }

    // Tests d'inscription
    @Test
    void registerUser_WithValidData_ShouldReturnSavedUser() {

        when(userRepository.findByUsername(anyString())).thenReturn(Optional.empty());
        when(userRepository.findByEmail(anyString())).thenReturn(Optional.empty());
        when(userRepository.findByPhoneNumber(anyString())).thenReturn(Optional.empty());
        when(passwordEncoder.encode(anyString())).thenReturn("encodedPassword");
        when(roleRepository.findByAuthority("USER")).thenReturn(Optional.of(new Role("USER")));
        when(userRepository.save(any(ApplicationUser.class))).thenReturn(sampleUser);


        ApplicationUser result = authenticationService.registerUser(validRegistrationDAO);

        // Then
        assertNotNull(result);
        assertEquals("newUser", result.getUsername());
        assertEquals("encodedPassword", result.getPassword());
        assertEquals(1, result.getAuthorities().size());
        verify(userRepository, times(1)).save(any(ApplicationUser.class));

        ArgumentCaptor<ApplicationUser> userCaptor = ArgumentCaptor.forClass(ApplicationUser.class);
        verify(userRepository).save(userCaptor.capture());

        ApplicationUser savedUser = userCaptor.getValue();
        assertEquals(1, savedUser.getAuthorities().size());

        assertTrue(savedUser.getAuthorities().stream()
                .anyMatch(role -> "USER".equals(role.getAuthority())));
    }

    @Test
    void registerUser_WithExistingUsername_ShouldThrowException() {
        // Given
        when(userRepository.findByUsername(anyString())).thenReturn(Optional.of(sampleUser));

        // When/Then
        assertThrows(DataIntegrityViolationException.class, () ->
                authenticationService.registerUser(validRegistrationDAO)
        );
    }

    @Test
    void registerUser_WithMissingUserRole_ShouldThrowException() {
        // Given
        when(userRepository.findByUsername(anyString())).thenReturn(Optional.empty());
        when(roleRepository.findByAuthority("USER")).thenReturn(Optional.empty());

        // When/Then
        assertThrows(IllegalArgumentException.class, () ->
                authenticationService.registerUser(validRegistrationDAO)
        );
    }

    // Tests de connexion
    @Test
    void loginUser_WithValidCredentials_ShouldReturnJwtResponse() {
        // Given
        Authentication mockAuth = mock(Authentication.class);
        when(authenticationManager.authenticate(any())).thenReturn(mockAuth);
        when(tokenService.generateJwt(mockAuth)).thenReturn("jwtToken");
        when(userRepository.findByUsername("newUser")).thenReturn(Optional.of(sampleUser));

        // When
        LoginResponseDTO response = authenticationService.loginUser("newUser", "password");

        // Then
        assertEquals(1L, response.getUserId());
        assertEquals("jwtToken", response.getJwt());
        verify(authenticationManager).authenticate(argThat(auth ->
                auth.getPrincipal().equals("newUser") &&
                        auth.getCredentials().equals("password")
        ));
    }

    @Test
    void loginUser_WithInvalidCredentials_ShouldThrowException() {
        // Given
        when(authenticationManager.authenticate(any()))
                .thenThrow(new BadCredentialsException("Invalid credentials"));

        // When/Then
        assertThrows(IllegalArgumentException.class, () ->
                authenticationService.loginUser("wrongUser", "wrongPass")
        );
    }

    @Test
    void loginUser_WithNonExistingUser_ShouldThrowException() {
        // Given
        Authentication mockAuth = mock(Authentication.class);
        when(authenticationManager.authenticate(any())).thenReturn(mockAuth);
        when(userRepository.findByUsername(anyString())).thenReturn(Optional.empty());

        // When/Then
        assertThrows(IllegalArgumentException.class, () ->
                authenticationService.loginUser("unknownUser", "password")
        );
    }

    // Tests supplémentaires
    @Test
    void registerUser_ShouldEncodePassword() {
        // Given
        ApplicationUser expectedUser = new ApplicationUser();
        expectedUser.setPassword("secureEncodedPassword");

        when(userRepository.findByUsername(anyString())).thenReturn(Optional.empty());
        when(userRepository.findByEmail(anyString())).thenReturn(Optional.empty());
        when(userRepository.findByPhoneNumber(anyString())).thenReturn(Optional.empty());
        when(passwordEncoder.encode("password")).thenReturn("secureEncodedPassword");
        when(roleRepository.findByAuthority("USER")).thenReturn(Optional.of(new Role("USER")));
        when(userRepository.save(any(ApplicationUser.class))).thenReturn(expectedUser);

        // When
        ApplicationUser result = authenticationService.registerUser(validRegistrationDAO);

        // Then
        assertEquals("secureEncodedPassword", result.getPassword());
        verify(passwordEncoder).encode("password");
    }

    @Test
    void registerUser_ShouldValidateAllUniqueFields() {
        // Given
        when(userRepository.findByUsername("newUser")).thenReturn(Optional.empty());
        when(userRepository.findByEmail("new@email.com")).thenReturn(Optional.of(sampleUser));

        // When/Then
        assertThrows(DataIntegrityViolationException.class, () ->
                authenticationService.registerUser(validRegistrationDAO)
        );
        verify(userRepository, never()).save(any());
    }
}
