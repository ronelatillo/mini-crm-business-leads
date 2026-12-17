package com.crm.backend.repository;

import com.crm.backend.model.Lead;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface LeadRepository extends JpaRepository<Lead, Long> {

    @Query("""
    Select l from Lead l
    WHERE(:search IS NULL OR :search='' 
    OR LOWER(l.name) LIKE LOWER(CONCAT('%', :search, '%'))
    OR LOWER(l.address) LIKE LOWER(CONCAT('%', :search, '%')))
    AND (:city IS NULL OR :city='' OR l.city=city)
    AND (:category IS NULL OR :category='' OR l.category=category)
    ORDER BY l.name ASC""")

    List<Lead> findFilteredLeads(
            @Param("search") String search,
            @Param("city") String city,
            @Param("category") String category
    );

    @Query("SELECT DISTINCT l.city FROM Lead l WHERE l.city IS NOT NULL ORDER BY l.city ASC")
    List<String> findDistinctCity();

    @Query("SELECT DISTINCT l.category FROM Lead l WHERE l.category IS NOT NULL ORDER BY l.category ASC")
    List<String> findDistinctCategory();
}
