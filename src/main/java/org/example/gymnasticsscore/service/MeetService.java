package org.example.gymnasticsscore.service;

import org.example.gymnasticsscore.dto.MeetDTO;
import org.example.gymnasticsscore.exception.BusinessRuleException;
import org.example.gymnasticsscore.exception.DuplicateResourceException;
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

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Locale;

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
        rejectSimilarMeet(dto.getName(), dto.getDate(), dto.getLocation(), null);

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
        rejectSimilarMeet(dto.getName(), dto.getDate(), dto.getLocation(), id);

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

    // Stops the same meet being entered twice. A meet is treated as a duplicate when another meet
    // is within SIMILAR_DATE_DAYS of its date and has a similar name and location.
    // A blank location doesn't count against a match, since it may simply not have been entered.
    private static final int SIMILAR_DATE_DAYS = 3;

    private void rejectSimilarMeet(String name, LocalDate date, String location, Long ignoreId) {
        if (date == null) return;
        String wantedName = comparable(name);
        String wantedPlace = comparable(location);

        for (Meet existing : meetRepository.findAll()) {
            if (existing.getId().equals(ignoreId) || existing.getDate() == null) continue;
            if (Math.abs(ChronoUnit.DAYS.between(existing.getDate(), date)) > SIMILAR_DATE_DAYS) continue;
            if (!similarText(wantedName, comparable(existing.getName()))) continue;

            String existingPlace = comparable(existing.getLocation());
            if (!wantedPlace.isEmpty() && !existingPlace.isEmpty() && !similarText(wantedPlace, existingPlace)) continue;

            throw new DuplicateResourceException(
                    "A similar meet is already listed: \"" + existing.getName() + "\" on " + existing.getDate()
                            + ". Open that meet instead of creating another one."
            );
        }
    }

    // Lowercase letters and digits only, so "Spring Invitational!" and "spring-invitational" match
    private String comparable(String text) {
        if (text == null) return "";
        return text.toLowerCase(Locale.ROOT).replaceAll("[^a-z0-9]", "");
    }

    private boolean similarText(String a, String b) {
        if (a.isEmpty() || b.isEmpty()) return false;
        if (a.equals(b)) return true;
        // One name contains the other, e.g. "springinvitational" and "springinvitationalmeet"
        if (Math.min(a.length(), b.length()) >= 6 && (a.contains(b) || b.contains(a))) return true;
        // Allow about one typo for every six letters
        int allowedEdits = Math.max(1, Math.min(a.length(), b.length()) / 6);
        return editDistance(a, b) <= allowedEdits;
    }

    // Number of single-letter changes needed to turn one text into the other
    private int editDistance(String a, String b) {
        int[] previous = new int[b.length() + 1];
        for (int j = 0; j <= b.length(); j++) previous[j] = j;
        for (int i = 1; i <= a.length(); i++) {
            int[] current = new int[b.length() + 1];
            current[0] = i;
            for (int j = 1; j <= b.length(); j++) {
                int cost = a.charAt(i - 1) == b.charAt(j - 1) ? 0 : 1;
                current[j] = Math.min(Math.min(current[j - 1] + 1, previous[j] + 1), previous[j - 1] + cost);
            }
            previous = current;
        }
        return previous[b.length()];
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
