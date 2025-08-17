package com.tontine.models;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class GroupMembershipEvent {
    private TontineGroup group;
    private ApplicationUser user;
    private LocalDateTime dateTime;
}
