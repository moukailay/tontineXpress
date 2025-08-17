package com.tontine.repository;

import com.tontine.models.ChatMessage;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface ChatMessageRepository extends JpaRepository<ChatMessage, Long> {

    // Récupérer les messages d'un groupe spécifique
    List<ChatMessage> findByGroup_GroupIdOrderByTimestampAsc(Long groupId);

    // Récupérer les messages d'un groupe avec pagination (plus récent d'abord)
    Page<ChatMessage> findByGroup_GroupIdOrderByTimestampDesc(Long groupId, Pageable pageable);

    // Récupérer les messages après une certaine date
    List<ChatMessage> findByGroup_GroupIdAndTimestampAfterOrderByTimestampAsc(
            Long groupId, LocalDateTime timestamp);

    // Rechercher des messages par leur contenu
    @Query("SELECT m FROM ChatMessage m WHERE m.group.groupId = :groupId " +
            "AND LOWER(m.content) LIKE LOWER(CONCAT('%', :query, '%')) " +
            "ORDER BY m.timestamp DESC")
    Page<ChatMessage> searchMessages(
            @Param("groupId") Long groupId,
            @Param("query") String query,
            Pageable pageable);

    // Récupérer le nombre de messages non lus depuis la dernière consultation
    @Query("SELECT COUNT(m) FROM ChatMessage m WHERE m.group.groupId = :groupId " +
            "AND m.timestamp > :lastSeen AND m.sender.userId != :userId")
    Long countUnreadMessages(
            @Param("groupId") Long groupId,
            @Param("lastSeen") LocalDateTime lastSeen,
            @Param("userId") Long userId);
}