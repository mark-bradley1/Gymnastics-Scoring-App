package org.example.gymnasticsscore.service;

import org.example.gymnasticsscore.dto.GymDTO;
import org.example.gymnasticsscore.exception.DuplicateResourceException;
import org.example.gymnasticsscore.exception.ResourceNotFoundException;
import org.example.gymnasticsscore.model.AppUser;
import org.example.gymnasticsscore.model.Gym;
import org.example.gymnasticsscore.model.Role;
import org.example.gymnasticsscore.repository.GymRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class GymService {

    private final GymRepository gymRepository;

    public GymService(GymRepository gymRepository) {
        this.gymRepository = gymRepository;
    }

    // Records which account added the gym, so its parent can change it later
    public Gym createGym(GymDTO dto, AppUser currentUser) {

        if (gymRepository.existsByName(dto.getName())) {
            throw new DuplicateResourceException(
                    "A gym with that name already exists"
            );
        }
        Gym gym = new Gym();
        gym.setName(dto.getName().trim());
        gym.setAbbreviation(cleanAbbreviation(dto.getAbbreviation()));
        gym.setCreatedById(currentUser.getId());

        return gymRepository.save(gym);
    }

    public List<Gym> getAllGyms() {
        return gymRepository.findAll();
    }

    public Gym getGym(Long id) {
        return gymRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Gym not found"));
    }

    // The parent who added the gym, or an admin, can change it
    public Gym updateGym(Long id, GymDTO dto, AppUser currentUser) {
        Gym gym = gymRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Gym not found"));

        requireCreatorOrAdmin(gym, currentUser);

        if (gymRepository.existsByNameAndIdNot(dto.getName(), id)) {
            throw new DuplicateResourceException(
                    "A gym with that name already exists"
            );
        }

        gym.setName(dto.getName().trim());
        gym.setAbbreviation(cleanAbbreviation(dto.getAbbreviation()));

        return gymRepository.save(gym);
    }

    private void requireCreatorOrAdmin(Gym gym, AppUser currentUser) {
        boolean isCreator = gym.getCreatedById() != null && gym.getCreatedById().equals(currentUser.getId());
        if (!isCreator && currentUser.getRole() != Role.ADMIN) {
            throw new AccessDeniedException("Only the parent who added this gym or an admin can change it");
        }
    }

    // Only admins delete gyms
    public void deleteGym(Long id) {
        Gym gym = gymRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Gym not found"));

        gymRepository.delete(gym);
    }

    // Blank input means "no abbreviation"
    private String cleanAbbreviation(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        return value.trim();
    }
}
