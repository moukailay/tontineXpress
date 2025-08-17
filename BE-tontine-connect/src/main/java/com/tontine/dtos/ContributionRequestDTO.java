package com.tontine.dtos;

import lombok.Data;

import java.time.LocalDate;
import java.util.Date;

@Data
public class ContributionRequestDTO {
    private Long userId;
    private Double amount;
    private LocalDate contributionDate;
}

