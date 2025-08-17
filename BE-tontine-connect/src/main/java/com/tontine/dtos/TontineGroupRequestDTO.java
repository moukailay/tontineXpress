package com.tontine.dtos;

import com.tontine.models.ApplicationUser;
import jakarta.validation.constraints.Min;
import lombok.Data;

import java.util.List;

@Data
public class TontineGroupRequestDTO {
    private String name;
    private int cycleDuration;
    private Double amountToContribute;

    @Min(value = 0, message = " ")
    private int maxMembers;
    private Long adminId;
    private List<Long> userIds;
}
