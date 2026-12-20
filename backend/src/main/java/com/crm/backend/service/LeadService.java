package com.crm.backend.service;

import com.crm.backend.dto.LeadFiltersResponseDTO;
import com.crm.backend.dto.LeadResponseDTO;
import com.crm.backend.dto.StatusCountResponseDTO;
import com.crm.backend.dto.UpdateLeadRequestDTO;
import com.crm.backend.model.Lead;
import com.crm.backend.repository.LeadRepository;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class LeadService {
    private final LeadRepository leadRepository;

    public LeadService(LeadRepository leadRepository){
        this.leadRepository = leadRepository;
    }

    public Page<LeadResponseDTO> getLeadsPage(String search, String city, String category, int page, int size){
        Pageable pageable = PageRequest.of(page,size);
        return leadRepository.findFilteredLeads(search, city, category, pageable)
                .map(LeadResponseDTO::from);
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
        exist.setCity(request.city());
        exist.setAddress(request.address());
        exist.setStatus(request.status());
        exist.setNotes(request.notes());

        return LeadResponseDTO.from(leadRepository.save(exist));
    }

    public StatusCountResponseDTO getStatusesCounts(){
        List<LeadRepository.statusQuery> leadStatus = leadRepository.countLeadsByStatus();
        long totalCount = 0;
        long newCount = 0;
        long contactedCount = 0;
        long interestedCount = 0;

        for(LeadRepository.statusQuery row : leadStatus){
            long count = row.getCount();
            totalCount += count;

            if(row.getStatus() == null) continue;

            switch(row.getStatus()){
                case New -> newCount = count;
                case Contacted -> contactedCount = count;
                case Interested -> interestedCount = count;
            }
        }

        return new StatusCountResponseDTO(totalCount, newCount, contactedCount, interestedCount);
    }


    public String exportDataToCSV(String search, String city, String category){
        List<LeadResponseDTO> response = leadRepository.findFilteredLeads(search, city, category, Pageable.unpaged())
                .map(LeadResponseDTO::from)
                .getContent();
        StringBuilder sb = new StringBuilder();
        sb.append("name,category,city,address,sourceUrl,phone,email,website,status,notes\n");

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
