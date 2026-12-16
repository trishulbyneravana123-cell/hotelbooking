package com.stayease.repository;

import com.stayease.model.Review;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ReviewRepository extends JpaRepository<Review, Long> {

    @EntityGraph(attributePaths = {"user", "hotel"})
    List<Review> findByHotelIdOrderByCreatedAtDesc(Long hotelId);

    @EntityGraph(attributePaths = {"user", "hotel"})
    List<Review> findTop6ByOrderByCreatedAtDesc();
}
