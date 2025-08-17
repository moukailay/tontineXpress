package com.tontine.dtos;

import lombok.Data;

import java.util.Set;

@Data
public class TontineGroupResponseDTO {
    private Long tontineGroupResponseId;
    private String name;
    private Set<String> memberUsernames;
    private int cycleDuration;
    private Double amountToContribute;
    private int maxMembers;
    private Long adminId;
    private String adminUsername;

}
