package com.crm.backend.service;

import com.crm.backend.dto.LeadFiltersResponseDTO;
import com.crm.backend.dto.LeadResponseDTO;
import com.crm.backend.dto.UpdateLeadRequestDTO;
import com.crm.backend.model.Lead;
import com.crm.backend.repository.LeadRepository;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.io.PrintWriter;
import java.util.List;

@Service
public class LeadService {
    private final LeadRepository leadRepository;

    public LeadService(LeadRepository leadRepository){
        this.leadRepository = leadRepository;
    }

    public List<LeadResponseDTO> getFilteredLeads(String search, String city, String category){
        return leadRepository.findFilteredLeads(search, city, category)
                .stream()
                .map(LeadResponseDTO::from)
                .toList();
    }

    public LeadFiltersResponseDTO getFilteredByOptions(){
        return new LeadFiltersResponseDTO(
                leadRepository.findDistinctCity(),
                leadRepository.findDistinctCategory()
        );
    }

    public LeadResponseDTO getLeadById(Long id){
        Lead lead = leadRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Lead not Found"));
        return LeadResponseDTO.from(lead);
    }

    public LeadResponseDTO updateLead(Long id, UpdateLeadRequestDTO request){
        Lead exist = leadRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Lead not Found"));

        exist.setName(request.name());
        exist.setSourceUrl(request.sourceUrl());
        exist.setEmail(request.email());
        exist.setWebsite(request.website());
        exist.setPhone(request.phone());
        exist.setCity(request.phone());
        exist.setAddress(request.address());
        exist.setStatus(request.status());
        exist.setNotes(request.notes());

        return LeadResponseDTO.from(leadRepository.save(exist));
    }


    public String exportDataToCSV(String search, String city, String category){
        List<LeadResponseDTO> response = getFilteredLeads(search,city,category);

        StringBuilder sb = new StringBuilder();
        sb.append("name,category,city,address,sourceUrl,phone,email,website,status,notes");

        for(LeadResponseDTO lead: response){
            String row = String.join(",",
                    csv(lead.name()),
                    csv(lead.category()),
                    csv(lead.city()),
                    csv(lead.address()),
                    csv(lead.sourceUrl()),
                    csv(lead.phone()),

                    csv(lead.email()),
                    csv(lead.website()),
                    lead.status() != null ? lead.status().name() : "",
                    csv(lead.notes())
            );
            sb.append(row).append("\n");
        }
        return sb.toString();

    }

    private String csv(String input){
        if(input == null){
            return "";
        }

        if(input.contains(",") || input.contains("\"") || input.contains("\n") || input.contains("\r")){
            return "\"" + input.replace("\"", "\"\"") + "\"";
        }
        return input;
    }

}
