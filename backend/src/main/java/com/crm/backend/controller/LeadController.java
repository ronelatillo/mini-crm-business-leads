package com.crm.backend.controller;

import com.crm.backend.dto.LeadFiltersResponseDTO;
import com.crm.backend.dto.LeadResponseDTO;
import com.crm.backend.dto.StatusCountResponseDTO;
import com.crm.backend.dto.UpdateLeadRequestDTO;
import com.crm.backend.model.Lead;
import com.crm.backend.repository.LeadRepository;
import com.crm.backend.service.LeadService;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.repository.query.Param;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.io.PrintWriter;
import java.util.List;

@RestController
@RequestMapping("/api/leads")
@CrossOrigin(origins = "*")
public class LeadController {

    private final LeadRepository leadRepository;
    private final LeadService leadService;

    public LeadController(LeadRepository leadRepository, LeadService leadService){
        this.leadRepository = leadRepository;
        this.leadService = leadService;
    }

    @GetMapping("/export")
    public ResponseEntity<String> exportLeadsToCSV(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String city,
            @RequestParam(required = false) String category
    ){
        String csv = leadService.exportDataToCSV(search, city, category);

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_TYPE, "text/csv; charset=UTF-8")
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"leads.csv\"")
                .body(csv);
    }


    @GetMapping
    public Page<LeadResponseDTO> getLeadsPage(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String city,
            @RequestParam(required = false) String category,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size

    ){
        return leadService.getLeadsPage(search, city, category, page, size);
    }

    @GetMapping("/filters")
    public LeadFiltersResponseDTO getLeadsByFilter(){
        return leadService.getFilteredByOptions();
    }

    @GetMapping("/{id}")
    public LeadResponseDTO getLeadByID(@PathVariable Long id){
        return leadService.getLeadById(id);
    }

    @PutMapping("/{id}")
    public LeadResponseDTO updateLead(
            @PathVariable Long id,
            @RequestBody UpdateLeadRequestDTO updateLeadRequestDTO
    ){
        return leadService.updateLead(id, updateLeadRequestDTO);
    }

    @GetMapping("/counts")
    public StatusCountResponseDTO getCountOfEachStatuses(){
        return leadService.getStatusesCounts();
    }

}
