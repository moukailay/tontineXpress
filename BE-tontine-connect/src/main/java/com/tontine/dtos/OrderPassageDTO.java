package com.tontine.dtos;


import lombok.Data;

import java.time.LocalDateTime;
@Data
public class OrderPassageDTO {
    private Long userId;
    private String username;
    private int rank;
    private LocalDateTime scheduledPaymentDate;
    private String paymentStatus;


    public OrderPassageDTO() {}


}

