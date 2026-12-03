package org.example.gymnasticsscore.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

// Used by an admin to set a temporary password for another account
public class ResetPasswordDTO {

    @NotBlank(message = "Enter a temporary password")
    @Size(min = 8, max = 100, message = "The temporary password must be at least 8 characters")
    private String newPassword;

    public String getNewPassword() {
        return newPassword;
    }

    public void setNewPassword(String newPassword) {
        this.newPassword = newPassword;
    }
}
