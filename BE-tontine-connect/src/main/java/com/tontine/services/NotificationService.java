package com.tontine.services;

import com.tontine.dtos.NotificationDTO;
import com.tontine.models.ApplicationUser;
import com.tontine.models.Notification;
import com.tontine.models.TontineGroup;
import com.tontine.repository.NotificationRepository;
import jakarta.transaction.Transactional;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;


@Slf4j
@Service
public class NotificationService {
    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private SimpMessagingTemplate messagingTemplate;
    @Autowired
    private WebSocketService webSocketService;

    /**
     * Envoie une notification à un utilisateur
     */
    public void notifyUser(ApplicationUser user, String title, String content, String actionUrl) {
        // Créer l'objet notification
        Map<String, Object> notification = new HashMap<>();
        notification.put("title", title);
        notification.put("content", content);
        notification.put("timestamp", LocalDateTime.now());
        notification.put("actionUrl", actionUrl);

        // Envoyer via WebSocket si l'utilisateur est connecté
        webSocketService.notifyUser(user.getUsername(), notification);

        // Vous pourriez aussi enregistrer la notification en base de données
        // ou utiliser un service de push notifications comme Firebase
        log.info("Fin notifyNewMessage");
    }

    /**
     * Notifie un utilisateur mentionné dans un message
     */
    public void notifyMention(ApplicationUser mentionedUser, ApplicationUser sender, Long groupId, String groupName) {
        String title = "Nouvelle mention";
        String content = sender.getUsername() + " vous a mentionné dans le groupe " + groupName;
        String actionUrl = "/group/" + groupId + "/chat";

        notifyUser(mentionedUser, title, content, actionUrl);
    }

    /**
     * Notifie les membres d'un groupe d'un nouveau message
     */
    public void notifyNewMessage(TontineGroup group, ApplicationUser sender, String messagePreview) {
        log.info("Début notifyNewMessage pour groupe={}, expéditeur={}", group.getName(), sender.getUsername());

        String title = "Nouveau message";
        String content = sender.getUsername() + " dans " + group.getName() + ": " + messagePreview;
        String actionUrl = "/group/" + group.getGroupId() + "/chat";

        // Notifier tous les membres sauf l'expéditeur
        group.getMembers().stream()
                .filter(user -> !user.equals(sender))
                .forEach(user -> notifyUser(user, title, content, actionUrl));
    }

    /**
     * Récupère toutes les notifications d'un utilisateur, triées par date (plus récentes d'abord)
     */
    public List<NotificationDTO> getNotificationsForUser(String username) {
        List<Notification> notifications = notificationRepository.findByUsernameOrderByTimestampDesc(username);
        return notifications.stream()
                .map(Notification::toDTO)
                .collect(Collectors.toList());
    }

    /**
     * Marque une notification spécifique comme lue
     */
    @Transactional
    public boolean markNotificationAsRead(Long notificationId, String username) {
        Optional<Notification> optNotification = notificationRepository.findById(notificationId);

        if (optNotification.isPresent()) {
            Notification notification = optNotification.get();

            // Vérifier que la notification appartient bien à l'utilisateur
            if (notification.getUsername().equals(username)) {
                notification.setRead(true);
                notificationRepository.save(notification);
                return true;
            }
        }

        return false;
    }

    /**
     * Marque toutes les notifications d'un utilisateur comme lues
     */
    @Transactional
    public void markAllNotificationsAsRead(String username) {
        List<Notification> notifications = notificationRepository.findByUsernameAndReadFalse(username);

        for (Notification notification : notifications) {
            notification.setRead(true);
            notificationRepository.save(notification);
        }
    }

    /**
     * Envoie une notification à un utilisateur spécifique
     */
    @Transactional
    public void sendNotificationToUser(String username, Notification notification) {
        // Sauvegarder la notification en base de données
        notification.setUsername(username);
        notification.setTimestamp(LocalDateTime.now());
        notification.setRead(false);
        notificationRepository.save(notification);

        // Envoyer la notification via WebSocket
        messagingTemplate.convertAndSendToUser(
                username,
                "/queue/notifications",
                notification.toDTO()
        );
    }

    /**
     * Envoie une notification globale à tous les utilisateurs
     */
    public void sendGlobalNotification(Notification notification) {
        // Pour une notification globale, on l'envoie juste par WebSocket sans la stocker
        messagingTemplate.convertAndSend("/topic/test", notification.toDTO());
    }

    /**
     * Crée une nouvelle notification pour un utilisateur
     */
    @Transactional
    public void createNotification(String username, String title, String content, String actionUrl) {
        Notification notification = new Notification();
        notification.setUsername(username);
        notification.setTitle(title);
        notification.setContent(content);
        notification.setActionUrl(actionUrl);
        notification.setTimestamp(LocalDateTime.now());
        notification.setRead(false);

        notificationRepository.save(notification);

        // Envoyer également par WebSocket
        messagingTemplate.convertAndSendToUser(
                username,
                "/queue/notifications",
                notification.toDTO()
        );
    }

}