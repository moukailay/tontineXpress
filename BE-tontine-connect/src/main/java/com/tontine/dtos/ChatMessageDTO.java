package com.tontine.dtos;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ChatMessageDTO {
    private Long messageId;
    private String content;
    private Long senderId;
    private String senderUsername;
    private String senderProfilePicture;
    private Long groupId;
    private LocalDateTime timestamp;
    private String attachmentUrl;
    private boolean edited;

    // Constructeur sans messageId pour la création
    public ChatMessageDTO(String content, Long senderId, String senderUsername,
                          String senderProfilePicture, Long groupId,
                          LocalDateTime timestamp, String attachmentUrl) {
        this.content = content;
        this.senderId = senderId;
        this.senderUsername = senderUsername;
        this.senderProfilePicture = senderProfilePicture;
        this.groupId = groupId;
        this.timestamp = timestamp;
        this.attachmentUrl = attachmentUrl;
        this.edited = false;
    }
}