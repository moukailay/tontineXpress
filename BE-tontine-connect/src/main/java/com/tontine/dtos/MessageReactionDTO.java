package com.tontine.dtos;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class MessageReactionDTO {
    private Long id;
    private Long messageId;
    private Long userId;
    private String username;
    private String emoji;
    private LocalDateTime createdAt;
}
