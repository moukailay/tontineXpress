package com.tontine.dtos;

import com.tontine.models.ApplicationUser;
import com.tontine.models.GroupJoinRequest;
import com.tontine.models.TontineGroup;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;


import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Date;
import java.util.Optional;

// DTO pour les demandes d'adhésion
@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class GroupJoinRequestDTO {
    private Long requestId;
    private String applicantUsername;
    private LocalDateTime requestDate;
    private String groupName;
    private String status;
    private Integer currentMembers;
    private Integer maxMembers;
    private Double contributionAmount;
    private String contributionFrequency;

}

