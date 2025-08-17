package com.tontine.dtos;

import lombok.Data;

import java.time.LocalDate;

@Data
public class ContributionResponseDTO {
    private Long contributionResponseDtoId;
    private Long groupId;
    private Long userId;
    private Double amount;
    private LocalDate contributionDate;
}
