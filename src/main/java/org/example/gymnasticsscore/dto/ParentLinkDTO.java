package org.example.gymnasticsscore.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public class ParentLinkDTO {

    @NotBlank(message = "Parent email is required")
    @Email(message = "Parent email must be a valid address")
    private String email;

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }
}
