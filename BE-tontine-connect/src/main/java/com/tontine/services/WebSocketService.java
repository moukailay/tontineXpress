package com.tontine.services;

import com.tontine.dtos.ChatMessageDTO;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

@Slf4j
@Service
public class WebSocketService {

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    /**
     * Envoie un message à tous les utilisateurs abonnés au canal d'un groupe
     */
    public void sendMessage(Long groupId, ChatMessageDTO message) {
        messagingTemplate.convertAndSend("/topic/group/" + groupId, message);
    }

    /**
     * Envoie une notification spécifique à un utilisateur
     */
    public void notifyUser(String username, Object notification) {
        log.info("Envoi de notification à l'utilisateur {} : {}", username, notification);
        messagingTemplate.convertAndSendToUser(
                username,
                "/queue/notifications",
                notification
        );
    }
}