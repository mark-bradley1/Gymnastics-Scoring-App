package org.example.gymnasticsscore.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public class MeetDTO {

    @NotBlank(message = "Meet name is required")
    private String name;

    @NotNull(message = "Meet date is required")
    private LocalDate date;

    // Optional. Last day of a multi-day meet. Leave empty for a single-day meet.
    private LocalDate endDate;

    // Optional. Venue name or address.
    @Size(max = 200, message = "Location must be 200 characters or less")
    private String location;

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public LocalDate getDate() {
        return date;
    }

    public void setDate(LocalDate date) {
        this.date = date;
    }

    public LocalDate getEndDate() {
        return endDate;
    }

    public void setEndDate(LocalDate endDate) {
        this.endDate = endDate;
    }

    public String getLocation() {
        return location;
    }

    public void setLocation(String location) {
        this.location = location;
    }
}
