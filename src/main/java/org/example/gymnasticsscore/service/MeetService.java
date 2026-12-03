package org.example.gymnasticsscore.service;

import org.example.gymnasticsscore.dto.MeetDTO;
import org.example.gymnasticsscore.exception.BusinessRuleException;
import org.example.gymnasticsscore.exception.ResourceNotFoundException;
import org.example.gymnasticsscore.model.Meet;
import org.example.gymnasticsscore.model.Scores;
import org.example.gymnasticsscore.repository.ManualPlaceRepository;
import org.example.gymnasticsscore.repository.MeetEntryRepository;
import org.example.gymnasticsscore.repository.MeetRepository;
import org.example.gymnasticsscore.repository.ScoresRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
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

    public Meet createMeet(MeetDTO dto) {
        Meet meet = new Meet();

        meet.setName(dto.getName());
        meet.setDate(dto.getDate());
        meet.setEndDate(cleanEndDate(dto));
        meet.setLocation(cleanLocation(dto.getLocation()));

        return meetRepository.save(meet);
    }

    public List<Meet> getAllMeets() {
        return meetRepository.findAll();
    }

    public Meet getMeetById(Long id) {
        return meetRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Meet not found"));
    }

    public Meet updateMeet(Long id, MeetDTO dto) {

        Meet meet = meetRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Meet not found"));

        meet.setName(dto.getName());
        meet.setDate(dto.getDate());
        meet.setEndDate(cleanEndDate(dto));
        meet.setLocation(cleanLocation(dto.getLocation()));

        return meetRepository.save(meet);
    }

    // No end date, or an end date equal to the start date, is stored as null (a single-day meet).
    // An end date before the start date is rejected.
    private LocalDate cleanEndDate(MeetDTO dto) {
        LocalDate end = dto.getEndDate();
        if (end == null || end.equals(dto.getDate())) {
            return null;
        }
        if (end.isBefore(dto.getDate())) {
            throw new BusinessRuleException("The end date can't be before the start date");
        }
        return end;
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
