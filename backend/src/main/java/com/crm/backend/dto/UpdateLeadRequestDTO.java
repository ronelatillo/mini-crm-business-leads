package com.crm.backend.dto;

import com.crm.backend.model.enu.Status;

public record UpdateLeadRequestDTO (
        String name,
        String sourceUrl,
        String website,
        String city,
        String address,
        String phone,
        String email,
        Status status,
        String notes
){}
