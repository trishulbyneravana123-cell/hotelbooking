package com.stayease.repository;

import com.stayease.model.Booking;
import com.stayease.model.BookingStatus;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    @EntityGraph(attributePaths = {"hotel", "room", "payment", "user"})
    List<Booking> findByUserIdOrderByCreatedAtDesc(Long userId);

    @EntityGraph(attributePaths = {"hotel", "room", "payment", "user"})
    List<Booking> findAllByOrderByCreatedAtDesc();

    @EntityGraph(attributePaths = {"hotel", "room", "payment", "user"})
    @Query("SELECT b FROM Booking b WHERE b.id = :id")
    Optional<Booking> findDetailedById(@Param("id") Long id);

    @EntityGraph(attributePaths = {"hotel", "room", "payment", "user"})
    Optional<Booking> findByBookingCode(String bookingCode);

    @Query("""
        SELECT COALESCE(SUM(b.numRooms), 0)
        FROM Booking b
        WHERE b.room.id = :roomId
          AND b.status <> :cancelledStatus
          AND b.checkInDate < :checkOutDate
          AND b.checkOutDate > :checkInDate
        """)
    int sumOverlappingBookedUnits(
            @Param("roomId") Long roomId,
            @Param("checkInDate") LocalDate checkInDate,
            @Param("checkOutDate") LocalDate checkOutDate,
            @Param("cancelledStatus") BookingStatus cancelledStatus
    );

    long countByStatus(BookingStatus status);
}
