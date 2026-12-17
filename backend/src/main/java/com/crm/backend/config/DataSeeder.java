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
    private final LeadRepository leadRepository;

    public DataSeeder(LeadRepository leadRepository){
        this.leadRepository = leadRepository;
    }

    @Override
    public void run(String... args) throws Exception{
        if(leadRepository.count() > 0){
            return;
        }

        List<Lead> leads = new ArrayList<>();
        ClassPathResource resource = new ClassPathResource("leads.csv");

        try(BufferedReader read = new BufferedReader(
                new InputStreamReader(resource.getInputStream(), StandardCharsets.UTF_8))){
            read.readLine();
            String line;

            while((line = read.readLine()) != null){
                if(line.isBlank()) continue;
                String regex = ",(?=(?:[^\"]*\"[^\"]*\")*[^\"]*$)";
                String[] columns = line.split(regex, -1);

                for(int i=0; i < columns.length; i++){
                    columns[i] = columns[i].trim().replaceAll("^\"|\"$", "");
//                    System.out.println("Column " + i + ": " + columns[i]);
                }

                if(columns[0].isBlank()) continue;

                Lead lead = new Lead();
                lead.setName(columns[0]);
                lead.setCategory(columns[1]);
                lead.setCity(columns[2]);
                lead.setAddress(columns[3]);
                lead.setSourceUrl(columns[4]);
                lead.setPhone(columns[5]);
                lead.setEmail(columns[6]);
                lead.setWebsite(columns[7]);
                String rawStatus = (columns.length >8 && columns[8].isBlank()) ? "New" : columns[8];
                lead.setStatus(Status.valueOf(rawStatus));
                lead.setNotes(columns.length > 9 ? columns[9] : "");

                leads.add(lead);
            }
        }catch (Exception e){
            e.printStackTrace();
        }

        leadRepository.saveAll(leads);
        System.out.println("Rows: "+ leads.size());
    }


}
