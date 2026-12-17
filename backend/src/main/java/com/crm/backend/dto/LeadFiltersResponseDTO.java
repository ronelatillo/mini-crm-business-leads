package com.crm.backend.dto;

import java.util.List;

public record LeadFiltersResponseDTO(
        List<String> cities,
        List<String> categories
){}
