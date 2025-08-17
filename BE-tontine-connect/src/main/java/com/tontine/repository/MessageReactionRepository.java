package com.tontine.repository;

import com.tontine.models.MessageReaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MessageReactionRepository extends JpaRepository<MessageReaction, Long> {

    List<MessageReaction> findByMessage_MessageId(Long messageId);

    // Vérifier si une réaction existe déjà pour un utilisateur et un emoji spécifiques
    Optional<MessageReaction> findByMessage_MessageIdAndUser_UserIdAndEmoji(
            Long messageId, Long userId, String emoji);

    // Supprimer une réaction
    void deleteByMessage_MessageIdAndUser_UserIdAndEmoji(
            Long messageId, Long userId, String emoji);

}