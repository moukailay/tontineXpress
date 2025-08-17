package com.tontine.models;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
public class Contribution {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long contributionId;

    @ManyToOne
    @JoinColumn(name = "group_id")
    private TontineGroup group;

    @ManyToOne
    @JoinColumn(name = "user_id")
    private ApplicationUser user;

    private Double amount;

    private LocalDate contributionDate;
}

