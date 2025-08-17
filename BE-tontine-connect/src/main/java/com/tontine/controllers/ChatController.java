package com.tontine.controllers;

import com.tontine.dtos.ChatMessageDTO;
import com.tontine.dtos.ChatMessageRequestDTO;
import com.tontine.dtos.ReactionDTO;
import com.tontine.models.MessageReaction;
import com.tontine.services.ChatService;
import com.tontine.services.TontineGroupService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.persistence.EntityNotFoundException;
import jakarta.validation.Valid;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.oauth2.jwt.Jwt;


import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/groups/{groupId}/chat")
@Tag(name = "Chat", description = "API pour gérer les messages de chat dans les groupes")
@Slf4j
public class ChatController {

    @Autowired
    private ChatService chatService;

    @Autowired
    private TontineGroupService tontineGroupService;

    @PostMapping
    @Operation(summary = "Envoyer un message")
    public ResponseEntity<ChatMessageDTO> sendMessage(
            @PathVariable Long groupId,
            @Valid @RequestBody ChatMessageRequestDTO requestDTO,
            Authentication authentication) {

        try {
            Long userId = tontineGroupService.getCurrentUser(authentication);

            ChatMessageDTO messageDTO = chatService.sendMessage(groupId, userId, requestDTO);
            return ResponseEntity.status(HttpStatus.CREATED).body(messageDTO);

        } catch (EntityNotFoundException ex) {
            log.warn("Tentative d'envoi de message dans un groupe inexistant: {}", ex.getMessage());
            return ResponseEntity.notFound().build();

        } catch (AccessDeniedException ex) {
            log.warn("Accès non autorisé à un chat de groupe: {}", ex.getMessage());
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();

        } catch (Exception ex) {
            log.error("Erreur lors de l'envoi d'un message: {}", ex.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping
    @Operation(summary = "Récupérer les messages récents")
    public ResponseEntity<Page<ChatMessageDTO>> getRecentMessages(
            @PathVariable Long groupId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            Authentication authentication) {

        try {
            // Vérifier que l'utilisateur a accès au groupe
            Long userId = tontineGroupService.getCurrentUser(authentication);

            // Récupérer les messages
            Page<ChatMessageDTO> messages = chatService.getRecentMessages(groupId, page, size);
            return ResponseEntity.ok(messages);

        } catch (EntityNotFoundException | AccessDeniedException ex) {
            log.warn("Accès non autorisé aux messages: {}", ex.getMessage());
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();

        } catch (Exception ex) {
            log.error("Erreur lors de la récupération des messages: {}", ex.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping("/since")
    @Operation(summary = "Récupérer les nouveaux messages depuis une date donnée")
    public ResponseEntity<List<ChatMessageDTO>> getMessagesSince(
            @PathVariable Long groupId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME)
            @Parameter(description = "Format: yyyy-MM-ddTHH:mm:ss") LocalDateTime since,
            Authentication authentication) {

        try {
            Long userId = tontineGroupService.getCurrentUser(authentication);

            List<ChatMessageDTO> messages = chatService.getMessagesSince(groupId, since);
            return ResponseEntity.ok(messages);

        } catch (EntityNotFoundException | AccessDeniedException ex) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
    }

    @PutMapping("/{messageId}")
    @Operation(summary = "Modifier un message")
    public ResponseEntity<ChatMessageDTO> updateMessage(
            @PathVariable Long groupId,
            @PathVariable Long messageId,
            @Valid @RequestBody ChatMessageRequestDTO requestDTO,
            Authentication authentication) {

        try {
            Long userId = tontineGroupService.getCurrentUser(authentication);

            ChatMessageDTO messageDTO = chatService.updateMessage(messageId, userId, requestDTO);
            return ResponseEntity.ok(messageDTO);

        } catch (EntityNotFoundException ex) {
            return ResponseEntity.notFound().build();

        } catch (AccessDeniedException ex) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
    }

    @DeleteMapping("/{messageId}")
    @Operation(summary = "Supprimer un message")
    public ResponseEntity<Void> deleteMessage(
            @PathVariable Long groupId,
            @PathVariable Long messageId,
            Authentication authentication) {

        try {
            Long userId = tontineGroupService.getCurrentUser(authentication);

            chatService.deleteMessage(messageId, userId);
            return ResponseEntity.noContent().build();

        } catch (EntityNotFoundException ex) {
            return ResponseEntity.notFound().build();

        } catch (AccessDeniedException ex) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
    }

    @GetMapping("/search")
    @Operation(summary = "Rechercher des messages")
    public ResponseEntity<Page<ChatMessageDTO>> searchMessages(
            @PathVariable Long groupId,
            @RequestParam String query,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            Authentication authentication) {

        try {
            Long userId = tontineGroupService.getCurrentUser(authentication);

            Page<ChatMessageDTO> messages = chatService.searchMessages(groupId, query, page, size);
            return ResponseEntity.ok(messages);

        } catch (EntityNotFoundException | AccessDeniedException ex) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
    }

    @GetMapping("/unread")
    @Operation(summary = "Compter les messages non lus")
    public ResponseEntity<Long> countUnreadMessages(
            @PathVariable Long groupId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime lastSeen,
            Authentication authentication) {

        try {
            Long userId = tontineGroupService.getCurrentUser(authentication);

            Long count = chatService.countUnreadMessages(groupId, userId, lastSeen);
            return ResponseEntity.ok(count);

        } catch (Exception ex) {
            log.error("Erreur lors du comptage des messages non lus: {}", ex.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }


    @PostMapping("/{messageId}/reactions")
    public ResponseEntity<ReactionDTO> addReaction(
            @PathVariable Long groupId,
            @PathVariable Long messageId,
            @RequestParam String emoji,
            Authentication authentication) {

        // Extraire l'ID de l'utilisateur depuis l'objet Authentication
        Long userId = extractUserIdFromAuthentication(authentication);

        // Appeler le service avec les bons paramètres
        MessageReaction reaction = chatService.addReaction(messageId, userId, emoji);

        // Convertir l'entité en DTO
        ReactionDTO reactionDTO = convertToDTO(reaction);

        return ResponseEntity.ok(reactionDTO);
    }

    private Long extractUserIdFromAuthentication(Authentication authentication) {
        if (authentication.getPrincipal() instanceof Jwt) {
            Jwt jwt = (Jwt) authentication.getPrincipal();
            // L'ID utilisateur est stocké dans le claim "userId"
            return jwt.getClaim("userId");
        }

        throw new IllegalStateException("Impossible d'extraire l'ID utilisateur de l'authentification");
    }

    private ReactionDTO convertToDTO(MessageReaction reaction) {
        ReactionDTO dto = new ReactionDTO();
        dto.setId(reaction.getId());
        dto.setEmoji(reaction.getEmoji());
        dto.setUserId(reaction.getUser().getUserId());
        dto.setUsername(reaction.getUser().getUsername());
        return dto;
    }

    @DeleteMapping("/{messageId}/reactions")
    @Operation(summary = "Supprimer une réaction d'un message")
    public ResponseEntity<?> removeReaction(
            @PathVariable Long groupId,
            @PathVariable Long messageId,
            @RequestParam String emoji,
            Authentication authentication) {

        try {
            Long userId = tontineGroupService.getCurrentUser(authentication);

            chatService.removeReaction(messageId, userId, emoji);
            return ResponseEntity.noContent().build();
        } catch (Exception ex) {
            return ResponseEntity.badRequest().body(ex.getMessage());
        }
    }

    @GetMapping("/{messageId}/reactions")
    @Operation(summary = "Récupérer les réactions d'un message")
    public ResponseEntity<List<ReactionDTO>> getReactions(
            @PathVariable Long groupId,
            @PathVariable Long messageId) {
        try {
            List<ReactionDTO> reactions = chatService.getReactions(messageId);
            return ResponseEntity.ok(reactions);
        } catch (Exception ex) {
            log.error("Erreur lors de la récupération des réactions: {}", ex.getMessage(), ex);
            return ResponseEntity.badRequest().body(null);
        }
    }

}