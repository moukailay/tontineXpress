package com.tontine.config;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.simp.config.ChannelRegistration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.web.socket.config.annotation.*;

@Configuration
@EnableWebSocketMessageBroker
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {

    @Autowired
    private WebSocketChannelInterceptor channelInterceptor;

    @Override
    public void configureMessageBroker(MessageBrokerRegistry config) {
        // Activer des canaux de diffusion simple
        config.enableSimpleBroker("/topic", "/queue");

        // Préfixe pour les endpoints qui gèrent les messages envoyés par les clients
        config.setApplicationDestinationPrefixes("/app");

        // Préfixe pour les messages destinés à un utilisateur spécifique
        config.setUserDestinationPrefix("/user");
    }

    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        // Point d'entrée WebSocket avec support SockJS
        registry.addEndpoint("/ws")
                // Autoriser à la fois localhost:5173 et localhost:8080
                .setAllowedOrigins("http://localhost:5173", "http://localhost:8080", "http://localhost:3000")
                .withSockJS();
    }

    @Override
    public void configureClientInboundChannel(ChannelRegistration registration) {
        // Ajout de l'intercepteur d'authentification pour les messages entrants
        registration.interceptors(channelInterceptor);
    }
}