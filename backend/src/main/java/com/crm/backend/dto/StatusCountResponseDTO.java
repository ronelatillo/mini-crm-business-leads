package com.crm.backend.dto;


import com.crm.backend.model.Lead;

public record StatusCountResponseDTO (
        long totalLead,
        long newCount,
        long contactedCount,
        long interestedCount
){ }
