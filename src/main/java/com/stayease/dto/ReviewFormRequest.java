package com.stayease.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;

public class ReviewFormRequest {

    @Min(1)
    @Max(5)
    private int rating = 5;

    @NotBlank(message = "Review headline is required")
    private String title;

    @NotBlank(message = "Review comment is required")
    private String comment;

    public int getRating() { return rating; }
    public void setRating(int rating) { this.rating = rating; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getComment() { return comment; }
    public void setComment(String comment) { this.comment = comment; }
}
