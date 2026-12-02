package org.example.gymnasticsscore.dto;

import jakarta.validation.constraints.NotNull;
import org.example.gymnasticsscore.model.Role;

public class RoleDTO {

    @NotNull(message = "Role is required")
    private Role role;

    public Role getRole() {
        return role;
    }

    public void setRole(Role role) {
        this.role = role;
    }
}
