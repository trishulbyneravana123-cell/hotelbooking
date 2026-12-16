package com.stayease.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public class RoomFormRequest {

    @NotNull(message = "Hotel is required")
    private Long hotelId;

    @NotBlank(message = "Room number is required")
    private String roomNumber;

    @NotBlank(message = "Room type is required")
    private String roomType;

    @NotNull(message = "Price per night is required")
    @DecimalMin(value = "500.00", message = "Nightly price must be at least 500")
    private BigDecimal pricePerNight;

    @Min(1)
    private int maxGuests = 2;

    @Min(1)
    private int totalUnits = 3;

    @NotBlank(message = "Bed type is required")
    private String bedType = "1 King Bed";

    @Min(100)
    private int sizeSqFt = 380;

    @NotBlank(message = "Facilities are required")
    private String facilities = "Free Wi-Fi, Breakfast Included, Air Conditioning, Smart TV";

    private String description;

    @NotBlank(message = "Image URL is required")
    private String imageUrl = "/images/room-deluxe.jpg";

    private boolean available = true;

    public Long getHotelId() { return hotelId; }
    public void setHotelId(Long hotelId) { this.hotelId = hotelId; }

    public String getRoomNumber() { return roomNumber; }
    public void setRoomNumber(String roomNumber) { this.roomNumber = roomNumber; }

    public String getRoomType() { return roomType; }
    public void setRoomType(String roomType) { this.roomType = roomType; }

    public BigDecimal getPricePerNight() { return pricePerNight; }
    public void setPricePerNight(BigDecimal pricePerNight) { this.pricePerNight = pricePerNight; }

    public int getMaxGuests() { return maxGuests; }
    public void setMaxGuests(int maxGuests) { this.maxGuests = maxGuests; }

    public int getTotalUnits() { return totalUnits; }
    public void setTotalUnits(int totalUnits) { this.totalUnits = totalUnits; }

    public String getBedType() { return bedType; }
    public void setBedType(String bedType) { this.bedType = bedType; }

    public int getSizeSqFt() { return sizeSqFt; }
    public void setSizeSqFt(int sizeSqFt) { this.sizeSqFt = sizeSqFt; }

    public String getFacilities() { return facilities; }
    public void setFacilities(String facilities) { this.facilities = facilities; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }

    public boolean isAvailable() { return available; }
    public void setAvailable(boolean available) { this.available = available; }
}
