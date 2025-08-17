package com.tontine.dao;

import com.tontine.dtos.ContributionResponseDTO;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class DashboardDTO {
    private String username;
    private String profilePictureUrl;
    private int activeTontinesCount;
    private double totalInvested;
    private double remainingToContribute;
    private List<String> tontines;
    private List<ContributionResponseDTO> recentContributions;
}

