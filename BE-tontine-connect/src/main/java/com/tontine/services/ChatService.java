package com.tontine.services;

import com.tontine.dtos.ChatMessageDTO;
import com.tontine.dtos.ChatMessageRequestDTO;
import com.tontine.dtos.MessageReactionDTO;
import com.tontine.dtos.ReactionDTO;
import com.tontine.models.ApplicationUser;
import com.tontine.models.ChatMessage;
import com.tontine.models.MessageReaction;
import com.tontine.models.TontineGroup;
import com.tontine.repository.ChatMessageRepository;
import com.tontine.repository.MessageReactionRepository;
import com.tontine.repository.TontineGroupRepository;
import com.tontine.repository.UserRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@Service
@Slf4j
@Transactional
public class ChatService {

    @Autowired
    private ChatMessageRepository chatMessageRepository;

    @Autowired
    private TontineGroupRepository tontineGroupRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private MessageReactionRepository reactionRepository;

    @Autowired
    private NotificationService notificationService;

    @Autowired
    private WebSocketService webSocketService;

    /**
     * Envoie un nouveau message dans un groupe
     */
//    public ChatMessageDTO sendMessage(Long groupId, Long senderId, ChatMessageRequestDTO requestDTO) {
//        TontineGroup group = tontineGroupRepository.findById(groupId)
//                .orElseThrow(() -> new EntityNotFoundException("Groupe non trouvé ID: " + groupId));
//
//        ApplicationUser sender = userRepository.findById(senderId)
//                .orElseThrow(() -> new EntityNotFoundException("Utilisateur non trouvé ID: " + senderId));
//
//        // Vérifier que l'expéditeur est membre du groupe
//        if (!group.getMembers().contains(sender)) {
//            throw new AccessDeniedException("L'utilisateur n'est pas membre de ce groupe");
//        }
//
//        // Créer et enregistrer le message
//        ChatMessage message = new ChatMessage();
//        message.setSender(sender);
//        message.setGroup(group);
//        message.setContent(requestDTO.getContent());
//        message.setAttachmentUrl(requestDTO.getAttachmentUrl());
//        message.setTimestamp(LocalDateTime.now());
//
//        Set<Long> mentionedUserIds = extractMentions(requestDTO.getContent(), groupId);
//        message.setMentionedUserIds(mentionedUserIds);
//
//        ChatMessage savedMessage = chatMessageRepository.save(message);
//
//        // Notifier les utilisateurs mentionnés
//        //notifyMentionedUsers(savedMessage, mentionedUserIds);
//
//        for (Long mentionedUserId : mentionedUserIds) {
//            ApplicationUser mentionedUser = userRepository.findById(mentionedUserId).orElse(null);
//            if (mentionedUser != null) {
//                notificationService.notifyMention(mentionedUser, sender, groupId, group.getName());
//            }
//        }
//
//        String messagePreview = requestDTO.getContent();
//        if (messagePreview.length() > 50) {
//            messagePreview = messagePreview.substring(0, 47) + "...";
//        }
//
//        notificationService.notifyNewMessage(group, sender, messagePreview);
//
//        log.info("Message envoyé: ID={}, contenu={}", savedMessage.getMessageId(), savedMessage.getContent());
//
//
//        // Convertir en DTO
//        ChatMessageDTO chatMessageDTO = mapToDTO(savedMessage);
//        notificationService.notifyNewMessage(group, sender, messagePreview);
//        return chatMessageDTO;
//
//
//    }

    public ChatMessageDTO sendMessage(Long groupId, Long senderId, ChatMessageRequestDTO requestDTO) {
        TontineGroup group = tontineGroupRepository.findById(groupId)
                .orElseThrow(() -> new EntityNotFoundException("Groupe non trouvé ID: " + groupId));

        ApplicationUser sender = userRepository.findById(senderId)
                .orElseThrow(() -> new EntityNotFoundException("Utilisateur non trouvé ID: " + senderId));

        // Vérifier que l'expéditeur est membre du groupe
        if (!group.getMembers().contains(sender)) {
            throw new AccessDeniedException("L'utilisateur n'est pas membre de ce groupe");
        }

        // Créer et enregistrer le message
        ChatMessage message = new ChatMessage();
        message.setSender(sender);
        message.setGroup(group);
        message.setContent(requestDTO.getContent());
        message.setAttachmentUrl(requestDTO.getAttachmentUrl());
        message.setTimestamp(LocalDateTime.now());

        Set<Long> mentionedUserIds = extractMentions(requestDTO.getContent(), groupId);
        message.setMentionedUserIds(mentionedUserIds);

        ChatMessage savedMessage = chatMessageRepository.save(message);

        // Notifier les utilisateurs mentionnés
        notifyMentionedUsers(savedMessage, mentionedUserIds);

        for (Long mentionedUserId : mentionedUserIds) {
            ApplicationUser mentionedUser = userRepository.findById(mentionedUserId).orElse(null);
            if (mentionedUser != null) {
                notificationService.notifyMention(mentionedUser, sender, groupId, group.getName());
            }
        }

        String messagePreview = requestDTO.getContent();
        if (messagePreview.length() > 50) {
            messagePreview = messagePreview.substring(0, 47) + "...";
        }

        log.info("Message envoyé: ID={}, contenu={}", savedMessage.getMessageId(), savedMessage.getContent());

        // Convertir en DTO
        ChatMessageDTO chatMessageDTO = mapToDTO(savedMessage);

        // Envoyer le message via WebSocket
        webSocketService.sendMessage(groupId, chatMessageDTO);

        // Envoyer les notifications (une seule fois)
        log.info("Envoi notification pour le groupe ID={}", groupId);
        notificationService.notifyNewMessage(group, sender, messagePreview);

        return chatMessageDTO;
    }

    /**
     * Récupère les messages récents d'un groupe avec pagination
     */
    public Page<ChatMessageDTO> getRecentMessages(Long groupId, int page, int size) {
        // Vérifier que le groupe existe
        if (!tontineGroupRepository.existsById(groupId)) {
            throw new EntityNotFoundException("Groupe non trouvé ID: " + groupId);
        }

        // Récupérer les messages paginés
        Page<ChatMessage> messages = chatMessageRepository.findByGroup_GroupIdOrderByTimestampDesc(
                groupId, PageRequest.of(page, size));

        // Convertir en DTOs
        return messages.map(this::mapToDTO);
    }

    /**
     * Récupère les nouveaux messages depuis une date donnée
     */
    public List<ChatMessageDTO> getMessagesSince(Long groupId, LocalDateTime since) {
        if (!tontineGroupRepository.existsById(groupId)) {
            throw new EntityNotFoundException("Groupe non trouvé ID: " + groupId);
        }

        List<ChatMessage> messages = chatMessageRepository
                .findByGroup_GroupIdAndTimestampAfterOrderByTimestampAsc(groupId, since);

        return messages.stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    /**
     * Modifie un message existant
     */
    public ChatMessageDTO updateMessage(Long messageId, Long userId, ChatMessageRequestDTO requestDTO) {
        ChatMessage message = chatMessageRepository.findById(messageId)
                .orElseThrow(() -> new EntityNotFoundException("Message non trouvé ID: " + messageId));

        // Vérifier que l'utilisateur est l'auteur du message
        if (!message.getSender().getUserId().equals(userId)) {
            throw new AccessDeniedException("Vous ne pouvez pas modifier ce message");
        }

        message.setContent(requestDTO.getContent());
        message.setAttachmentUrl(requestDTO.getAttachmentUrl());
        message.setEdited(true);

        ChatMessage updatedMessage = chatMessageRepository.save(message);
        return mapToDTO(updatedMessage);
    }

    /**
     * Supprime un message
     */
    public void deleteMessage(Long messageId, Long userId) {
        ChatMessage message = chatMessageRepository.findById(messageId)
                .orElseThrow(() -> new EntityNotFoundException("Message non trouvé ID: " + messageId));

        TontineGroup group = message.getGroup();

        // Vérifier que l'utilisateur est l'auteur du message ou l'admin du groupe
        if (!message.getSender().getUserId().equals(userId) &&
                !group.getGroupAdmin().getUserId().equals(userId)) {
            throw new AccessDeniedException("Vous n'êtes pas autorisé à supprimer ce message");
        }

        chatMessageRepository.delete(message);
    }

    /**
     * Recherche des messages dans un groupe
     */
    public Page<ChatMessageDTO> searchMessages(Long groupId, String query, int page, int size) {
        if (!tontineGroupRepository.existsById(groupId)) {
            throw new EntityNotFoundException("Groupe non trouvé ID: " + groupId);
        }

        Page<ChatMessage> messages = chatMessageRepository.searchMessages(
                groupId, query, PageRequest.of(page, size));

        return messages.map(this::mapToDTO);
    }

    /**
     * Conversion d'un modèle ChatMessage en ChatMessageDTO
     */
    private ChatMessageDTO mapToDTO(ChatMessage message) {
        ApplicationUser sender = message.getSender();

        return new ChatMessageDTO(
                message.getMessageId(),
                message.getContent(),
                sender.getUserId(),
                sender.getUsername(),
                sender.getProfilePictureUrl(),
                message.getGroup().getGroupId(),
                message.getTimestamp(),
                message.getAttachmentUrl(),
                message.isEdited()
        );
    }

    /**
     * Compte les messages non lus pour un utilisateur
     */
    public Long countUnreadMessages(Long groupId, Long userId, LocalDateTime lastSeen) {
        return chatMessageRepository.countUnreadMessages(groupId, lastSeen, userId);
    }

    // Ajouter ces méthodes à ChatService.java

    /**
     * Ajoute une réaction à un message
     */
    public MessageReaction addReaction(Long messageId, Long userId, String emoji) {
        ChatMessage message = chatMessageRepository.findById(messageId)
                .orElseThrow(() -> new EntityNotFoundException("Message non trouvé"));

        ApplicationUser user = userRepository.findById(userId)
                .orElseThrow(() -> new EntityNotFoundException("Utilisateur non trouvé"));

        // Vérifier si la réaction existe déjà
        Optional<MessageReaction> existingReaction = reactionRepository
                .findByMessage_MessageIdAndUser_UserIdAndEmoji(messageId, userId, emoji);

        if (existingReaction.isPresent()) {
            // La réaction existe déjà, on la retourne
            return existingReaction.get();
        }

        // Créer une nouvelle réaction
        MessageReaction reaction = new MessageReaction();
        reaction.setMessage(message);
        reaction.setUser(user);
        reaction.setEmoji(emoji);

        return reactionRepository.save(reaction);
    }

    /**
     * Supprime une réaction d'un message
     */
    public void removeReaction(Long messageId, Long userId, String emoji) {
        reactionRepository.deleteByMessage_MessageIdAndUser_UserIdAndEmoji(
                messageId, userId, emoji);
    }

    /**
     * Récupère toutes les réactions pour un message avec gestion des proxies Hibernate
     */
    @Transactional(readOnly = true, propagation = Propagation.REQUIRES_NEW)
    public List<ReactionDTO> getReactions(Long messageId) {
        List<MessageReaction> reactions = reactionRepository.findByMessage_MessageId(messageId);

        // Convertir directement en DTOs pour éviter les problèmes de proxy
        return reactions.stream()
                .map(reaction -> {
                    ReactionDTO dto = new ReactionDTO();
                    dto.setId(reaction.getId());
                    dto.setEmoji(reaction.getEmoji());
                    dto.setUserId(reaction.getUser().getUserId());
                    dto.setUsername(reaction.getUser().getUsername());
                    return dto;
                })
                .collect(Collectors.toList());
    }

    /**
     * Analyse le contenu d'un message et extrait les mentions
     */
    private Set<Long> extractMentions(String content, Long groupId) {
        Set<Long> mentionedUserIds = new HashSet<>();

        // Pattern pour reconnaître les mentions: @username
        Pattern pattern = Pattern.compile("@(\\w+)");
        Matcher matcher = pattern.matcher(content);

        // Récupérer le groupe
        TontineGroup group = tontineGroupRepository.findById(groupId)
                .orElseThrow(() -> new EntityNotFoundException("Groupe non trouvé"));

        // Pour chaque mention trouvée
        while (matcher.find()) {
            String username = matcher.group(1);

            // Trouver l'utilisateur mentionné parmi les membres du groupe
            Optional<ApplicationUser> mentionedUser = group.getMembers().stream()
                    .filter(user -> user.getUsername().equals(username))
                    .findFirst();

            mentionedUser.ifPresent(user -> mentionedUserIds.add(user.getUserId()));
        }

        return mentionedUserIds;
    }

    /**
     * Envoie des notifications aux utilisateurs mentionnés
     */
    private void notifyMentionedUsers(ChatMessage message, Set<Long> mentionedUserIds) {
        mentionedUserIds.forEach(userId -> {
            ApplicationUser user = userRepository.findById(userId).orElse(null);
            if (user != null) {
                // Créer une notification
                // Vous auriez besoin d'implémenter un service de notification
                // notificationService.createNotification(user, message);
            }
        });
    }


    /**
     * Convertit une entité MessageReaction en MessageReactionDTO
     */
    private MessageReactionDTO mapReactionToDTO(MessageReaction reaction) {
        return new MessageReactionDTO(
                reaction.getId(),
                reaction.getMessage().getMessageId(),
                reaction.getUser().getUserId(),
                reaction.getUser().getUsername(),
                reaction.getEmoji(),
                reaction.getCreatedAt()
        );
    }

    /**
     * Récupère toutes les réactions pour un message sous forme de DTOs
     */
    @Transactional(readOnly = true)
    public List<MessageReactionDTO> getReactionDTOs(Long messageId) {
        List<MessageReaction> reactions = reactionRepository.findByMessage_MessageId(messageId);
        return reactions.stream()
                .map(this::mapReactionToDTO)
                .collect(Collectors.toList());
    }

    /**
     * Ajoute une réaction à un message et retourne un DTO
     */
    public MessageReactionDTO addReactionAndReturnDTO(Long messageId, Long userId, String emoji) {
        MessageReaction reaction = addReaction(messageId, userId, emoji);
        return mapReactionToDTO(reaction);
    }

}