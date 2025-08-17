package com.tontine.dtos;

import lombok.Data;

@Data
public class PaymentRequestDTO {
    private Double amount;
    private Long groupId;
    private String currency;
}
