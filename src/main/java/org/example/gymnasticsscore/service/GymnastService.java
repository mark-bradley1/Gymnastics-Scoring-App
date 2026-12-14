package org.example.gymnasticsscore.service;

import org.example.gymnasticsscore.dto.GymnastDTO;
import org.example.gymnasticsscore.exception.BusinessRuleException;
import org.example.gymnasticsscore.exception.DuplicateResourceException;
import org.example.gymnasticsscore.exception.ResourceNotFoundException;
import org.example.gymnasticsscore.model.AppUser;
import org.example.gymnasticsscore.model.Gym;
import org.example.gymnasticsscore.model.Gymnast;
import org.example.gymnasticsscore.model.Role;
import org.example.gymnasticsscore.repository.AppUserRepository;
import org.example.gymnasticsscore.repository.GymRepository;
import org.example.gymnasticsscore.repository.GymnastFollowRepository;
import org.example.gymnasticsscore.repository.GymnastRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class GymnastService {

    private final GymnastRepository gymnastRepository;
    private final GymRepository gymRepository;
    private final AppUserRepository appUserRepository;
    private final GymnastFollowRepository gymnastFollowRepository;

    public GymnastService(GymnastRepository gymnastRepository,
                          GymRepository gymRepository,
                          AppUserRepository appUserRepository,
                          GymnastFollowRepository gymnastFollowRepository) {
        this.gymnastRepository = gymnastRepository;
        this.gymRepository = gymRepository;
        this.appUserRepository = appUserRepository;
        this.gymnastFollowRepository = gymnastFollowRepository;
    }

    // The parent who creates a gymnast is linked to it. Other parents are linked with addParent.
    public Gymnast createGymnast(GymnastDTO dto, AppUser currentUser) {

        Gym gym = gymRepository.findById(dto.getGymId())
                .orElseThrow(() -> new ResourceNotFoundException("Gym not found"));

        Gymnast gymnast = new Gymnast();

        gymnast.setFirstName(dto.getFirstName().trim());
        gymnast.setLastName(dto.getLastName().trim());
        gymnast.setBirthDate(dto.getBirthDate());
        gymnast.setLevel(dto.getLevel());
        gymnast.setGender(dto.getGender());
        gymnast.setGym(gym);
        gymnast.getParents().add(currentUser);

        return gymnastRepository.save(gymnast);
    }

    public List<Gymnast> getAllGymnasts() {
        return gymnastRepository.findAll();
    }

    public Gymnast getGymnast(Long id) {
        return gymnastRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Gymnast not found"));
    }

    public Gymnast updateGymnast(Long id, GymnastDTO dto, AppUser currentUser) {

        Gymnast gymnast = getGymnast(id);
        requireLinkedParentOrAdmin(gymnast, currentUser);

        Gym gym = gymRepository.findById(dto.getGymId())
                .orElseThrow(() -> new ResourceNotFoundException("Gym not found"));

        gymnast.setFirstName(dto.getFirstName().trim());
        gymnast.setLastName(dto.getLastName().trim());
        gymnast.setBirthDate(dto.getBirthDate());
        gymnast.setLevel(dto.getLevel());
        gymnast.setGender(dto.getGender());
        gymnast.setGym(gym);

        return gymnastRepository.save(gymnast);
    }

    @Transactional
    public void deleteGymnast(Long id, AppUser currentUser) {
        Gymnast gymnast = getGymnast(id);
        requireLinkedParentOrAdmin(gymnast, currentUser);

        // Users' follows of this gymnast go too, so the delete doesn't fail
        gymnastFollowRepository.deleteByGymnast_Id(id);
        gymnastRepository.delete(gymnast);
    }

    // Links another parent account to this gymnast by email. The other parent must already have signed up.
    public Gymnast addParent(Long gymnastId, String email, AppUser currentUser) {
        Gymnast gymnast = getGymnast(gymnastId);
        requireLinkedParentOrAdmin(gymnast, currentUser);

        AppUser parent = appUserRepository.findByEmail(AppUserService.normalizeEmail(email))
                .orElseThrow(() -> new ResourceNotFoundException(
                        "No account found for that email. The other parent needs to sign up first."));

        if (parent.getRole() != Role.PARENT) {
            throw new BusinessRuleException("Only parent accounts can be linked to a gymnast");
        }
        boolean alreadyLinked = gymnast.getParents().stream()
                .anyMatch(linked -> linked.getId().equals(parent.getId()));
        if (alreadyLinked) {
            throw new DuplicateResourceException("That parent is already linked to this gymnast");
        }

        gymnast.getParents().add(parent);
        return gymnastRepository.save(gymnast);
    }

    // Unlinks a parent from this gymnast. A gymnast always keeps at least one parent.
    public Gymnast removeParent(Long gymnastId, Long parentId, AppUser currentUser) {
        Gymnast gymnast = getGymnast(gymnastId);
        requireLinkedParentOrAdmin(gymnast, currentUser);

        boolean linked = gymnast.getParents().stream()
                .anyMatch(parent -> parent.getId().equals(parentId));
        if (!linked) {
            throw new ResourceNotFoundException("That parent isn't linked to this gymnast");
        }
        if (gymnast.getParents().size() == 1) {
            throw new BusinessRuleException("A gymnast needs at least one parent");
        }

        gymnast.getParents().removeIf(parent -> parent.getId().equals(parentId));
        return gymnastRepository.save(gymnast);
    }

    private void requireLinkedParentOrAdmin(Gymnast gymnast, AppUser currentUser) {
        boolean isLinked = gymnast.getParents().stream()
                .anyMatch(parent -> parent.getId().equals(currentUser.getId()));

        if (!isLinked && currentUser.getRole() != Role.ADMIN) {
            throw new AccessDeniedException("Only a parent linked to this gymnast or an admin can change this profile");
        }
    }
}
