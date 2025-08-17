package com.tontine.dtos;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ChatMessageRequestDTO {

    @NotBlank(message = "Le contenu du message ne peut pas être vide")
    @Size(max = 1000, message = "Le message ne peut pas dépasser 1000 caractères")
    @NotBlank(message = "Le contenu du message ne peut pas être vide", groups = NoFileGroup.class)
    private String content;

    public interface NoFileGroup {}

    // URL de pièce jointe optionnelle
    private String attachmentUrl;

    @AssertTrue(message = "Le contenu du message ou un fichier est requis")
    public boolean isContentOrFileProvided() {
        return (content != null && !content.trim().isEmpty()) ||
                (attachmentUrl != null && !attachmentUrl.trim().isEmpty());
    }
}