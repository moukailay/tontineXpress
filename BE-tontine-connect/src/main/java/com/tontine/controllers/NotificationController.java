package com.tontine.controllers;


import com.tontine.dtos.NotificationDTO;
import com.tontine.models.Notification;
import com.tontine.services.NotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    @Autowired
    private NotificationService notificationService;

    /**
     * Récupère toutes les notifications de l'utilisateur courant
     */
    @GetMapping
    public ResponseEntity<List<NotificationDTO>> getAllNotifications() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String username = auth.getName();
        List<NotificationDTO> notifications = notificationService.getNotificationsForUser(username);
        return ResponseEntity.ok(notifications);
    }

    /**
     * Marque une notification spécifique comme lue
     */
    @PostMapping("/{id}/read")
    public ResponseEntity<Void> markNotificationAsRead(@PathVariable("id") Long id) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String username = auth.getName();
        boolean success = notificationService.markNotificationAsRead(id, username);

        if (success) {
            return ResponseEntity.ok().build();
        } else {
            return ResponseEntity.notFound().build();
        }
    }

    /**
     * Marque toutes les notifications de l'utilisateur comme lues
     */
    @PostMapping("/read-all")
    public ResponseEntity<Void> markAllNotificationsAsRead() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String username = auth.getName();
        notificationService.markAllNotificationsAsRead(username);
        return ResponseEntity.ok().build();
    }

    /**
     * Endpoint de test pour envoyer une notification à un utilisateur spécifique
     * À utiliser uniquement en développement
     */
    @PostMapping("/test/user/{username}")
    public ResponseEntity<Void> sendTestNotificationToUser(@PathVariable("username") String username) {
        Notification testNotification = new Notification();
        testNotification.setTitle("Test de notification");
        testNotification.setContent("Ceci est une notification de test pour " + username);
        testNotification.setRead(false);

        notificationService.sendNotificationToUser(username, testNotification);
        return ResponseEntity.ok().build();
    }

    /**
     * Endpoint de test pour envoyer une notification globale
     * À utiliser uniquement en développement
     */
    @PostMapping("/test/global")
    public ResponseEntity<Void> sendTestGlobalNotification() {
        Notification testNotification = new Notification();
        testNotification.setTitle("Notification globale");
        testNotification.setContent("Ceci est une notification globale de test");
        testNotification.setRead(false);

        notificationService.sendGlobalNotification(testNotification);
        return ResponseEntity.ok().build();
    }
}
