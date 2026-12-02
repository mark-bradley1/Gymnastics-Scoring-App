package org.example.gymnasticsscore.repository;

import org.example.gymnasticsscore.model.AppUser;
import org.example.gymnasticsscore.model.Role;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface AppUserRepository extends JpaRepository<AppUser, Long> {

    Optional<AppUser> findByEmail(String email);

    boolean existsByEmail(String email);

    boolean existsByRole(Role role);
}
