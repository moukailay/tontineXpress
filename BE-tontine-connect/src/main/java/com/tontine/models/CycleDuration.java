package com.tontine.models;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class CycleDuration {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private Long cycleId;

    private Double amount;

    @ManyToOne
    @JoinColumn(name = "contributor_id", nullable = false)
    private ApplicationUser contributor;

    @ManyToOne
    @JoinColumn(name = "group_id", nullable = false)
    private TontineGroup group;

    private LocalDate date;
}
