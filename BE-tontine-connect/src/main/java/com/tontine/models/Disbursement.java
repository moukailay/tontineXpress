package com.tontine.models;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Disbursement {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "group_id")
    private TontineGroup group;

    @ManyToOne
    @JoinColumn(name = "beneficiary_id")
    private ApplicationUser beneficiary;

    private Double amount;

    private int cycleNumber;

    private LocalDateTime disbursementDate;

    @Enumerated(EnumType.STRING)
    private DisbursementStatus status;

    // Statut du versement
    public enum DisbursementStatus {
        PENDING,    // En attente de traitement
        PROCESSED,  // Traité avec succès
        FAILED      // Échec du versement
    }
}
