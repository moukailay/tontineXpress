package com.tontine.models;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(onlyExplicitlyIncluded = true)
@Entity
@Table(name = "payments", uniqueConstraints = {
        @UniqueConstraint(columnNames = {"stripe_payment_intent_id"})
})
public class Payment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @EqualsAndHashCode.Include
    private Long id;


    private String stripePaymentIntentId;
    private String stripeClientSecret;

    private Double amount;
    private String currency;

    @Enumerated(EnumType.STRING)
    private PaymentStatusEnum status;

    private LocalDateTime createdDate;


    @ManyToOne
    private ApplicationUser user;


    @ManyToOne
    private TontineGroup group;

    // ...
}
