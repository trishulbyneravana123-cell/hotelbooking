package com.stayease.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;

@Entity
@Table(name = "hotels")
public class Hotel {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Hotel name is required")
    @Column(nullable = false, length = 150)
    private String name;

    @NotBlank(message = "City is required")
    @Column(nullable = false, length = 100)
    private String city;

    @NotBlank(message = "Address is required")
    @Column(nullable = false, length = 255)
    private String address;

    @NotBlank(message = "Description is required")
    @Column(nullable = false, columnDefinition = "TEXT")
    private String description;

    @Min(1)
    @Max(5)
    @Column(name = "star_rating", nullable = false)
    private int starRating = 5;

    @NotBlank(message = "Facilities are required")
    @Column(nullable = false, length = 500)
    private String facilities;

    @NotBlank(message = "Image URL is required")
    @Column(name = "image_url", nullable = false, length = 255)
    private String imageUrl;

    @Column(name = "gallery_images", length = 1000)
    private String galleryImages;

    @Column(name = "contact_email", length = 150)
    private String contactEmail;

    @Column(name = "contact_phone", length = 30)
    private String contactPhone;

    @Column(nullable = false)
    private boolean featured = false;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @OneToMany(mappedBy = "hotel", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("pricePerNight ASC")
    private List<Room> rooms = new ArrayList<>();

    @OneToMany(mappedBy = "hotel", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("createdAt DESC")
    private Set<Review> reviews = new LinkedHashSet<>();

    public Hotel() {}

    @Transient
    public List<String> getFacilityList() {
        if (facilities == null || facilities.isBlank()) {
            return List.of();
        }
        return Arrays.stream(facilities.split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .toList();
    }

    @Transient
    public List<String> getGalleryImageList() {
        if (galleryImages == null || galleryImages.isBlank()) {
            return List.of(imageUrl);
        }
        return Arrays.stream(galleryImages.split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .toList();
    }

    @Transient
    public BigDecimal getStartingPrice() {
        return rooms.stream()
                .filter(Room::isAvailable)
                .map(Room::getPricePerNight)
                .min(BigDecimal::compareTo)
                .orElseGet(() -> rooms.stream()
                        .map(Room::getPricePerNight)
                        .min(BigDecimal::compareTo)
                        .orElse(BigDecimal.ZERO));
    }

    @Transient
    public double getAverageReviewRating() {
        if (reviews == null || reviews.isEmpty()) {
            return (double) starRating;
        }
        double avg = reviews.stream().mapToInt(Review::getRating).average().orElse(starRating);
        return Math.round(avg * 10.0) / 10.0;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }

    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public int getStarRating() { return starRating; }
    public void setStarRating(int starRating) { this.starRating = starRating; }

    public String getFacilities() { return facilities; }
    public void setFacilities(String facilities) { this.facilities = facilities; }

    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }

    public String getGalleryImages() { return galleryImages; }
    public void setGalleryImages(String galleryImages) { this.galleryImages = galleryImages; }

    public String getContactEmail() { return contactEmail; }
    public void setContactEmail(String contactEmail) { this.contactEmail = contactEmail; }

    public String getContactPhone() { return contactPhone; }
    public void setContactPhone(String contactPhone) { this.contactPhone = contactPhone; }

    public boolean isFeatured() { return featured; }
    public void setFeatured(boolean featured) { this.featured = featured; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public List<Room> getRooms() { return rooms; }
    public void setRooms(List<Room> rooms) { this.rooms = rooms; }

    public Set<Review> getReviews() { return reviews; }
    public void setReviews(Set<Review> reviews) { this.reviews = reviews; }
}
