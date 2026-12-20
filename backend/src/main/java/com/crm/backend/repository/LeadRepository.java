package com.crm.backend.repository;

import com.crm.backend.model.Lead;
import com.crm.backend.model.enu.Status;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface LeadRepository extends JpaRepository<Lead, Long> {

    interface statusQuery{
        long getCount();
        Status getStatus();
    }

    @Query("""
    SELECT l FROM Lead l
    WHERE(:search IS NULL OR :search='' 
    OR LOWER(l.name) LIKE LOWER(CONCAT('%', :search, '%'))
    OR LOWER(l.address) LIKE LOWER(CONCAT('%', :search, '%')))
    AND (:city IS NULL OR :city='' OR l.city = :city)
    AND (:category IS NULL OR :category='' OR l.category = :category)
    ORDER BY l.name ASC""")
    Page<Lead> findFilteredLeads(
            @Param("search") String search,
            @Param("city") String city,
            @Param("category") String category,
            Pageable pageable
    );

    @Query("SELECT l.status AS status, COUNT(l) AS count FROM Lead l GROUP BY l.status")
    List<statusQuery> countLeadsByStatus();

    @Query("SELECT DISTINCT l.city FROM Lead l WHERE l.city IS NOT NULL ORDER BY l.city ASC")
    List<String> findDistinctCity();

    @Query("SELECT DISTINCT l.category FROM Lead l WHERE l.category IS NOT NULL ORDER BY l.category ASC")
    List<String> findDistinctCategory();


}
