package com.crm.backend.config;

import com.crm.backend.model.Lead;
import com.crm.backend.model.enu.Status;
import com.crm.backend.repository.LeadRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {
    private static final int REQUIRED_COLUMNS = 8; // name..website

    private final LeadRepository leadRepository;

    public DataSeeder(LeadRepository leadRepository) {
        this.leadRepository = leadRepository;
    }

    @Override
    public void run(String... args) throws Exception {
        if (leadRepository.count() > 0) {
            return;
        }

        List<Lead> leads = new ArrayList<>();
        int skipped = 0;
        ClassPathResource resource = new ClassPathResource("leads.csv");

        try (BufferedReader reader = new BufferedReader(
                new InputStreamReader(resource.getInputStream(), StandardCharsets.UTF_8))) {

            reader.readLine(); // header
            String line;
            int lineNumber = 1;

            while ((line = reader.readLine()) != null) {
                lineNumber++;
                if (line.isBlank()) continue;

                try {
                    Lead lead = parseRow(line);
                    if (lead == null) {
                        skipped++;
                        System.out.println("Skipped line " + lineNumber + ": missing required field");
                        continue;
                    }
                    leads.add(lead);
                } catch (Exception e) {
                    skipped++;
                    System.out.println("Skipped line " + lineNumber + ": " + e.getMessage());
                }
            }
        }

        leadRepository.saveAll(leads);
        System.out.println("Seeded rows: " + leads.size() + ", skipped: " + skipped);
    }

    private Lead parseRow(String line) {
        String regex = ",(?=(?:[^\"]*\"[^\"]*\")*[^\"]*$)";
        String[] columns = line.split(regex, -1);

        for (int i = 0; i < columns.length; i++) {
            columns[i] = columns[i].trim().replaceAll("^\"|\"$", "");
        }

        if (columns.length < REQUIRED_COLUMNS) {
            throw new IllegalArgumentException("expected at least " + REQUIRED_COLUMNS
                    + " columns, got " + columns.length);
        }

        // Required by the assessment: name, category, city, address, source URL
        if (columns[0].isBlank() || columns[1].isBlank() || columns[2].isBlank()
                || columns[3].isBlank() || columns[4].isBlank()) {
            return null;
        }

        Lead lead = new Lead();
        lead.setName(columns[0]);
        lead.setCategory(columns[1]);
        lead.setCity(columns[2]);
        lead.setAddress(columns[3]);
        lead.setSourceUrl(columns[4]);
        lead.setPhone(columns[5]);
        lead.setEmail(columns[6]);
        lead.setWebsite(columns[7]);
        lead.setStatus(parseStatus(columns.length > 8 ? columns[8] : ""));
        lead.setNotes(columns.length > 9 ? columns[9] : "");
        return lead;
    }

    private Status parseStatus(String raw) {
        if (raw == null || raw.isBlank()) {
            return Status.New;
        }
        try {
            return Status.valueOf(raw.trim());
        } catch (IllegalArgumentException e) {
            return Status.New;
        }
    }
}