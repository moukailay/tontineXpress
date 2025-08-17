package com.tontine.controllers;

import com.tontine.dtos.NotificationDTO;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

import java.security.Principal;
import java.time.LocalDateTime;

/**
 * Contrôleur pour gérer les messages WebSocket
 */
@Controller
public class WebSocketMessageController {

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    /**
     * Endpoint pour envoyer un message global à tous les utilisateurs
     */
    @MessageMapping("/send/global")
    @SendTo("/topic/test")
    public NotificationDTO sendGlobalMessage(String message) {
        NotificationDTO notification = new NotificationDTO();
        notification.setTitle("Message global");
        notification.setContent(message);
        notification.setTimestamp(LocalDateTime.now().toString());
        notification.setRead(false);
        return notification;
    }

    /**
     * Endpoint pour envoyer un message à un utilisateur spécifique
     */
    @MessageMapping("/send/user")
    public void sendUserMessage(String message, Principal principal, String targetUser) {
        NotificationDTO notification = new NotificationDTO();
        notification.setTitle("Message personnel");
        notification.setContent(message);
        notification.setTimestamp(LocalDateTime.now().toString());
        notification.setRead(false);

        messagingTemplate.convertAndSendToUser(
                targetUser,
                "/queue/notifications",
                notification
        );
    }

    /**
     * Endpoint pour tester l'envoi d'une notification à l'utilisateur actuellement connecté
     */
    @MessageMapping("/test/self")
    public void testSelfNotification(Principal principal) {
        if (principal == null) {
            return;
        }

        String username = principal.getName();

        NotificationDTO notification = new NotificationDTO();
        notification.setTitle("Test de notification");
        notification.setContent("Ceci est une notification de test envoyée à " + username);
        notification.setTimestamp(LocalDateTime.now().toString());
        notification.setRead(false);

        messagingTemplate.convertAndSendToUser(
                username,
                "/queue/notifications",
                notification
        );
    }
}
