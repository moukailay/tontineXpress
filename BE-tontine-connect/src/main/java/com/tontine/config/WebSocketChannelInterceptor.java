package com.tontine.config;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.security.oauth2.resource.OAuth2ResourceServerProperties;
import org.springframework.lang.NonNull;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageHeaderAccessor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtException;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.stereotype.Component;

@Component
@Slf4j
public class WebSocketChannelInterceptor implements ChannelInterceptor {

    @Autowired
    private JwtDecoder jwtDecoder;

    @Autowired
    private JwtAuthenticationConverter jwtAuthenticationConverter;

    @Override
    public Message<?> preSend(@NonNull Message<?> message, @NonNull MessageChannel channel) {
        StompHeaderAccessor accessor = MessageHeaderAccessor.getAccessor(message, StompHeaderAccessor.class);

        if (accessor != null && StompCommand.CONNECT.equals(accessor.getCommand())) {
            log.info("Traitement d'une connexion STOMP");

            // Afficher tous les headers pour déboguer
            accessor.getMessageHeaders().forEach((key, value) -> {
                log.info("Header {}: {}", key, value);
            });

            // Pour accéder aux en-têtes STOMP spécifiques
            log.info("Session ID: {}", accessor.getSessionId());
            log.info("Destination: {}", accessor.getDestination());

            // Vérifier l'en-tête d'autorisation spécifiquement
            String authHeader = accessor.getFirstNativeHeader("Authorization");
            log.info("Authorization Header: {}", authHeader);

            // Extraction du token
            String token = extractTokenFromHeader(accessor);

            if (token != null) {
                log.info("Token JWT trouvé, validation...");
                try {
                    // Décodage et validation du token JWT
                    Jwt jwt = jwtDecoder.decode(token);

                    // Conversion du JWT en Authentication
                    Authentication auth = jwtAuthenticationConverter.convert(jwt);
                    SecurityContextHolder.getContext().setAuthentication(auth);
                    accessor.setUser(auth);

                    log.info("Authentification WebSocket réussie pour l'utilisateur: {}", jwt.getSubject());
                } catch (JwtException e) {
                    log.error("Token JWT invalide", e);
                }
            } else {
                log.warn("Aucun token d'authentification trouvé");
            }
        }

        return message;
    }

    private String extractTokenFromHeader(StompHeaderAccessor accessor) {
        String authHeader = accessor.getFirstNativeHeader("Authorization");
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            return authHeader.substring(7);
        }
        return null;
    }
}