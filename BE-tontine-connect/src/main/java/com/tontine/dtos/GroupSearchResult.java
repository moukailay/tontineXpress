package com.tontine.dtos;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class GroupSearchResult {
    private Long groupId;
    private String name;
    private Double amountToContribute;
    private Integer cycleDuration;
    private Integer maxMembers;
    private Integer memberCount;
}