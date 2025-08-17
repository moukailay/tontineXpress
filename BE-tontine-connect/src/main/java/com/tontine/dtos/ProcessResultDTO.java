package com.tontine.dtos;

import java.time.LocalDateTime;


public record ProcessResultDTO(String message, LocalDateTime processedAt) {}
