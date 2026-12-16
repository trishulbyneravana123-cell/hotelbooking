package com.stayease.repository;

import com.stayease.model.Hotel;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface HotelRepository extends JpaRepository<Hotel, Long> {

    @EntityGraph(attributePaths = {"rooms", "reviews"})
    List<Hotel> findByFeaturedTrueOrderByStarRatingDesc();

    @EntityGraph(attributePaths = {"rooms", "reviews"})
    @Query("""
        SELECT DISTINCT h FROM Hotel h
        LEFT JOIN h.rooms r
        WHERE (:keyword IS NULL OR :keyword = '' OR
               LOWER(h.name) LIKE LOWER(CONCAT('%', :keyword, '%')) OR
               LOWER(h.city) LIKE LOWER(CONCAT('%', :keyword, '%')) OR
               LOWER(h.address) LIKE LOWER(CONCAT('%', :keyword, '%')))
          AND (:city IS NULL OR :city = '' OR LOWER(h.city) = LOWER(:city))
          AND (:minStars IS NULL OR h.starRating >= :minStars)
          AND (:facility IS NULL OR :facility = '' OR LOWER(h.facilities) LIKE LOWER(CONCAT('%', :facility, '%')))
        ORDER BY h.featured DESC, h.starRating DESC, h.name ASC
        """)
    List<Hotel> searchHotels(
            @Param("keyword") String keyword,
            @Param("city") String city,
            @Param("minStars") Integer minStars,
            @Param("facility") String facility
    );

    @EntityGraph(attributePaths = {"rooms", "reviews"})
    @Query("SELECT h FROM Hotel h WHERE h.id = :id")
    Optional<Hotel> findDetailedById(@Param("id") Long id);

    @Query("SELECT DISTINCT h.city FROM Hotel h ORDER BY h.city ASC")
    List<String> findAllDistinctCities();
}
