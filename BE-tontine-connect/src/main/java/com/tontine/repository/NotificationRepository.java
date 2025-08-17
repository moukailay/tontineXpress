package com.tontine.repository;

import com.tontine.models.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, Long> {

    /**
     * Trouve toutes les notifications d'un utilisateur, triées par date (plus récentes d'abord)
     */
    List<Notification> findByUsernameOrderByTimestampDesc(String username);

    /**
     * Trouve toutes les notifications non lues d'un utilisateur
     */
    List<Notification> findByUsernameAndReadFalse(String username);

    /**
     * Compte le nombre de notifications non lues pour un utilisateur
     */
    long countByUsernameAndReadFalse(String username);
}
