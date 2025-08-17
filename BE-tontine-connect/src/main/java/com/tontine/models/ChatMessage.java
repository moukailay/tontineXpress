package com.tontine.models;

import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ChatMessage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long messageId;

    @Column(nullable = false, length = 1000)
    private String content;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "sender_id", nullable = false)
    private ApplicationUser sender;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "group_id", nullable = false)
    @JsonBackReference
    private TontineGroup group;

    @Column(nullable = false)
    private LocalDateTime timestamp = LocalDateTime.now();

    @ElementCollection
    @CollectionTable(name = "message_mentions",
            joinColumns = @JoinColumn(name = "message_id"))
    @Column(name = "user_id")
    private Set<Long> mentionedUserIds = new HashSet<>();

    // Pour les éventuelles pièces jointes ou images
    private String attachmentUrl;

    // Flag pour marquer si un message a été modifié
    private boolean edited = false;

    private String attachmentType;

    private Long attachmentSize;

    private String attachmentName;

    // Constructeur pratique pour créer un nouveau message
    public ChatMessage(ApplicationUser sender, TontineGroup group, String content) {
        this.sender = sender;
        this.group = group;
        this.content = content;
        this.timestamp = LocalDateTime.now();
    }
}