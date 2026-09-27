package com.wastematch.repository;

import com.wastematch.entity.Category;
import com.wastematch.entity.Material;
import com.wastematch.entity.MaterialStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface MaterialRepository extends JpaRepository<Material, Long> {

    List<Material> findByOwnerIdOrderByCreatedAtDesc(Long ownerId);

    List<Material> findByStatusOrderByCreatedAtDesc(MaterialStatus status);

    @Query("""
        select m from Material m
        where m.status = com.wastematch.entity.MaterialStatus.AVAILABLE
          and (:category is null or m.category = :category)
          and (:location is null or lower(m.location) = lower(:location))
          and (:condition is null or m.condition = :condition)
          and (:free is null
               or (:free = true and m.offerType = com.wastematch.entity.OfferType.FREE)
               or (:free = false and m.offerType = com.wastematch.entity.OfferType.SET_AMOUNT))
          and (:search is null or lower(m.name) like lower(concat('%', :search, '%'))
               or lower(m.description) like lower(concat('%', :search, '%')))
        order by m.createdAt desc
        """)
    List<Material> search(
            @Param("category") Category category,
            @Param("location") String location,
            @Param("condition") com.wastematch.entity.Condition condition,
            @Param("free") Boolean free,
            @Param("search") String search
    );

    List<Material> findByCategoryAndStatus(Category category, MaterialStatus status);
}
