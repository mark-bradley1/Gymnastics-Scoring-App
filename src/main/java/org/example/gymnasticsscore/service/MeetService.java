package org.example.gymnasticsscore.service;

import org.example.gymnasticsscore.dto.MeetDTO;
import org.example.gymnasticsscore.exception.BusinessRuleException;
import org.example.gymnasticsscore.exception.ResourceNotFoundException;
import org.example.gymnasticsscore.model.AppUser;
import org.example.gymnasticsscore.model.Meet;
import org.example.gymnasticsscore.model.Role;
import org.example.gymnasticsscore.model.Scores;
import org.example.gymnasticsscore.repository.ManualPlaceRepository;
import org.example.gymnasticsscore.repository.MeetEntryRepository;
import org.example.gymnasticsscore.repository.MeetRepository;
import org.example.gymnasticsscore.repository.ScoresRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class MeetService {

    private final MeetRepository meetRepository;
    private final MeetEntryRepository meetEntryRepository;
    private final ScoresRepository scoresRepository;
    private final ManualPlaceRepository manualPlaceRepository;
    private final boolean allowDeleteWithScores;

    public MeetService(MeetRepository meetRepository,
                       MeetEntryRepository meetEntryRepository,
                       ScoresRepository scoresRepository,
                       ManualPlaceRepository manualPlaceRepository,
                       @Value("${app.meets.allow-delete-with-scores:true}") boolean allowDeleteWithScores) {
        this.meetRepository = meetRepository;
        this.meetEntryRepository = meetEntryRepository;
        this.scoresRepository = scoresRepository;
        this.manualPlaceRepository = manualPlaceRepository;
        this.allowDeleteWithScores = allowDeleteWithScores;
    }

    // Records which account created the meet, so its parent can change it later
    public Meet createMeet(MeetDTO dto, AppUser currentUser) {
        Meet meet = new Meet();

        meet.setName(dto.getName());
        meet.setDate(dto.getDate());
        meet.setLocation(cleanLocation(dto.getLocation()));
        meet.setCreatedById(currentUser.getId());

        return meetRepository.save(meet);
    }

    public List<Meet> getAllMeets() {
        return meetRepository.findAll();
    }

    public Meet getMeetById(Long id) {
        return meetRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Meet not found"));
    }

    // The parent who created the meet, or an admin, can change it
    public Meet updateMeet(Long id, MeetDTO dto, AppUser currentUser) {
        Meet meet = meetRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Meet not found"));

        requireCreatorOrAdmin(meet, currentUser);

        meet.setName(dto.getName());
        meet.setDate(dto.getDate());
        meet.setLocation(cleanLocation(dto.getLocation()));

        return meetRepository.save(meet);
    }

    private void requireCreatorOrAdmin(Meet meet, AppUser currentUser) {
        boolean isCreator = meet.getCreatedById() != null && meet.getCreatedById().equals(currentUser.getId());
        if (!isCreator && currentUser.getRole() != Role.ADMIN) {
            throw new AccessDeniedException("Only the parent who created this meet or an admin can change it");
        }
    }

    // Blank location is stored as null so "no location" is consistent
    private String cleanLocation(String location) {
        return location == null || location.isBlank() ? null : location.trim();
    }

    // While testing (app.meets.allow-delete-with-scores=true) the meet is removed together with its
    // gymnast entries and scores. Before deploying, set it to false so meets with scores are protected.
    @Transactional
    public void deleteMeet(Long id) {
        Meet meet = getMeetById(id);

        List<Scores> scores = scoresRepository.findByMeet_Id(id);
        if (!scores.isEmpty() && !allowDeleteWithScores) {
            throw new BusinessRuleException("This meet has scores recorded and can't be deleted");
        }

        scoresRepository.deleteAll(scores);
        manualPlaceRepository.deleteAll(manualPlaceRepository.findByMeetEntry_Meet_Id(id));
        meetEntryRepository.deleteAll(meetEntryRepository.findByMeet_Id(id));
        meetRepository.delete(meet);
    }
}
