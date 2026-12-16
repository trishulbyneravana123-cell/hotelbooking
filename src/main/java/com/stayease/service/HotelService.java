package com.stayease.service;

import com.stayease.dto.HotelFormRequest;
import com.stayease.dto.ReviewFormRequest;
import com.stayease.dto.RoomFormRequest;
import com.stayease.exception.ResourceNotFoundException;
import com.stayease.model.Hotel;
import com.stayease.model.Review;
import com.stayease.model.Room;
import com.stayease.model.User;
import com.stayease.repository.HotelRepository;
import com.stayease.repository.ReviewRepository;
import com.stayease.repository.RoomRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@Transactional
public class HotelService {

    private final HotelRepository hotelRepository;
    private final RoomRepository roomRepository;
    private final ReviewRepository reviewRepository;

    public HotelService(
            HotelRepository hotelRepository,
            RoomRepository roomRepository,
            ReviewRepository reviewRepository
    ) {
        this.hotelRepository = hotelRepository;
        this.roomRepository = roomRepository;
        this.reviewRepository = reviewRepository;
    }

    @Transactional(readOnly = true)
    public List<Hotel> getFeaturedHotels() {
        return hotelRepository.findByFeaturedTrueOrderByStarRatingDesc();
    }

    @Transactional(readOnly = true)
    public List<Hotel> searchHotels(String keyword, String city, Integer minStars, BigDecimal maxPrice, String facility) {
        List<Hotel> matches = hotelRepository.searchHotels(keyword, city, minStars, facility);
        if (maxPrice == null) {
            return matches;
        }
        return matches.stream()
                .filter(h -> h.getStartingPrice().compareTo(BigDecimal.ZERO) > 0
                        && h.getStartingPrice().compareTo(maxPrice) <= 0)
                .toList();
    }

    @Transactional(readOnly = true)
    public Hotel getHotelById(Long id) {
        return hotelRepository.findDetailedById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Hotel not found with ID: " + id));
    }

    @Transactional(readOnly = true)
    public List<Hotel> getAllHotels() {
        return hotelRepository.searchHotels(null, null, null, null);
    }

    @Transactional(readOnly = true)
    public List<String> getAllCities() {
        return hotelRepository.findAllDistinctCities();
    }

    @Transactional(readOnly = true)
    public List<Room> filterRooms(String city, String roomType, BigDecimal maxPrice, Integer minGuests, boolean onlyAvailable) {
        return roomRepository.filterRooms(city, roomType, maxPrice, minGuests, onlyAvailable);
    }

    @Transactional(readOnly = true)
    public List<Room> getAllRooms() {
        return roomRepository.findAllByOrderByHotelNameAscPricePerNightAsc();
    }

    @Transactional(readOnly = true)
    public Room getRoomById(Long roomId) {
        return roomRepository.findWithHotelById(roomId)
                .orElseThrow(() -> new ResourceNotFoundException("Room not found with ID: " + roomId));
    }

    public Hotel saveOrUpdateHotel(HotelFormRequest req) {
        Hotel hotel = (req.getId() != null)
                ? getHotelById(req.getId())
                : new Hotel();

        hotel.setName(req.getName().trim());
        hotel.setCity(req.getCity().trim());
        hotel.setAddress(req.getAddress().trim());
        hotel.setDescription(req.getDescription().trim());
        hotel.setStarRating(req.getStarRating());
        hotel.setFacilities(req.getFacilities().trim());
        hotel.setImageUrl(req.getImageUrl().trim());
        if (hotel.getGalleryImages() == null || hotel.getGalleryImages().isBlank()) {
            hotel.setGalleryImages(req.getImageUrl().trim() + ",/images/room-suite.jpg,/images/room-deluxe.jpg");
        }
        hotel.setContactEmail(req.getContactEmail() != null && !req.getContactEmail().isBlank()
                ? req.getContactEmail().trim()
                : "concierge@stayease.com");
        hotel.setContactPhone(req.getContactPhone() != null && !req.getContactPhone().isBlank()
                ? req.getContactPhone().trim()
                : "+91 80 4567 8900");
        hotel.setFeatured(req.isFeatured());

        return hotelRepository.save(hotel);
    }

    public void deleteHotel(Long hotelId) {
        Hotel hotel = getHotelById(hotelId);
        hotelRepository.delete(hotel);
    }

    public Room addRoom(RoomFormRequest req) {
        Hotel hotel = getHotelById(req.getHotelId());
        Room room = new Room();
        room.setHotel(hotel);
        room.setRoomNumber(req.getRoomNumber().trim());
        room.setRoomType(req.getRoomType().trim());
        room.setPricePerNight(req.getPricePerNight());
        room.setMaxGuests(req.getMaxGuests());
        room.setTotalUnits(req.getTotalUnits());
        room.setBedType(req.getBedType().trim());
        room.setSizeSqFt(req.getSizeSqFt());
        room.setFacilities(req.getFacilities().trim());
        room.setDescription(req.getDescription() != null && !req.getDescription().isBlank()
                ? req.getDescription().trim()
                : "Thoughtfully designed sanctuary featuring bespoke furnishings and modern amenities.");
        room.setImageUrl(req.getImageUrl().trim());
        room.setAvailable(req.isAvailable());
        return roomRepository.save(room);
    }

    public Room updateRoomPriceAndUnits(Long roomId, BigDecimal newPrice, int totalUnits) {
        if (newPrice == null || newPrice.compareTo(BigDecimal.valueOf(500)) < 0) {
            throw new IllegalArgumentException("Room price must be at least ₹500 per night.");
        }
        if (totalUnits < 1) {
            throw new IllegalArgumentException("Total room units must be at least 1.");
        }
        Room room = getRoomById(roomId);
        room.setPricePerNight(newPrice);
        room.setTotalUnits(totalUnits);
        return roomRepository.save(room);
    }

    public void toggleRoomAvailability(Long roomId) {
        Room room = getRoomById(roomId);
        room.setAvailable(!room.isAvailable());
        roomRepository.save(room);
    }

    public Review addReview(Long hotelId, User user, ReviewFormRequest req) {
        Hotel hotel = getHotelById(hotelId);
        Review review = new Review();
        review.setHotel(hotel);
        review.setUser(user);
        review.setRating(req.getRating());
        review.setTitle(req.getTitle().trim());
        review.setComment(req.getComment().trim());
        return reviewRepository.save(review);
    }

    @Transactional(readOnly = true)
    public List<Review> getLatestReviews() {
        return reviewRepository.findTop6ByOrderByCreatedAtDesc();
    }

    @Transactional(readOnly = true)
    public List<Review> getHotelReviews(Long hotelId) {
        return reviewRepository.findByHotelIdOrderByCreatedAtDesc(hotelId);
    }

    @Transactional(readOnly = true)
    public long countHotels() {
        return hotelRepository.count();
    }

    @Transactional(readOnly = true)
    public long countRooms() {
        return roomRepository.count();
    }

    @Transactional(readOnly = true)
    public long countAvailableRooms() {
        return roomRepository.countByAvailableTrue();
    }
}
