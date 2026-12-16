package com.stayease.repository;

import com.stayease.model.Room;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

public interface RoomRepository extends JpaRepository<Room, Long> {

    @EntityGraph(attributePaths = {"hotel"})
    List<Room> findByHotelIdOrderByPricePerNightAsc(Long hotelId);

    @EntityGraph(attributePaths = {"hotel"})
    @Query("""
        SELECT r FROM Room r
        JOIN r.hotel h
        WHERE (:city IS NULL OR :city = '' OR LOWER(h.city) = LOWER(:city))
          AND (:roomType IS NULL OR :roomType = '' OR LOWER(r.roomType) = LOWER(:roomType))
          AND (:maxPrice IS NULL OR r.pricePerNight <= :maxPrice)
          AND (:minGuests IS NULL OR r.maxGuests >= :minGuests)
          AND (:onlyAvailable = false OR r.available = true)
        ORDER BY r.pricePerNight ASC
        """)
    List<Room> filterRooms(
            @Param("city") String city,
            @Param("roomType") String roomType,
            @Param("maxPrice") BigDecimal maxPrice,
            @Param("minGuests") Integer minGuests,
            @Param("onlyAvailable") boolean onlyAvailable
    );

    @EntityGraph(attributePaths = {"hotel"})
    @Query("SELECT r FROM Room r WHERE r.id = :id")
    Optional<Room> findWithHotelById(@Param("id") Long id);

    @EntityGraph(attributePaths = {"hotel"})
    List<Room> findAllByOrderByHotelNameAscPricePerNightAsc();

    long countByAvailableTrue();
}
