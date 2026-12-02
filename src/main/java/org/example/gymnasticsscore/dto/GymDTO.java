package org.example.gymnasticsscore.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class GymDTO {

    @NotBlank(message = "Gym name is required")
    private String name;

    // Optional, e.g. "SLGC"
    @Size(max = 20, message = "Abbreviation must be 20 characters or fewer")
    private String abbreviation;

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getAbbreviation() {
        return abbreviation;
    }

    public void setAbbreviation(String abbreviation) {
        this.abbreviation = abbreviation;
    }
}
