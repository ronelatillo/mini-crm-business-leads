package com.crm.backend.dto;


import com.crm.backend.model.Lead;
import com.crm.backend.model.enu.Status;

public record LeadResponseDTO(
        Long id,
        String name,
        String category,
        String city,
        String address,
        String sourceUrl,
        String website,
        String email,
        String phone,
        Status status,
        String notes
){
    public static LeadResponseDTO from(Lead lead){
        return new LeadResponseDTO(
                lead.getId(),
                lead.getName(),
                lead.getCategory(),
                lead.getCity(),
                lead.getAddress(),
                lead.getSourceUrl(),
                lead.getWebsite(),
                lead.getEmail(),
                lead.getPhone(),
                lead.getStatus(),
                lead.getNotes()
        );
    }
}

