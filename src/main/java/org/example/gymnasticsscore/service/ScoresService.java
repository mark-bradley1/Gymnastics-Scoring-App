package org.example.gymnasticsscore.service;

import org.example.gymnasticsscore.dto.ScoresDTO;
import org.example.gymnasticsscore.exception.BusinessRuleException;
import org.example.gymnasticsscore.exception.DuplicateResourceException;
import org.example.gymnasticsscore.exception.ResourceNotFoundException;
import org.example.gymnasticsscore.model.AppUser;
import org.example.gymnasticsscore.model.Gymnast;
import org.example.gymnasticsscore.model.Meet;
import org.example.gymnasticsscore.model.Scores;
import org.example.gymnasticsscore.repository.GymnastRepository;
import org.example.gymnasticsscore.repository.MeetEntryRepository;
import org.example.gymnasticsscore.repository.MeetRepository;
import org.example.gymnasticsscore.repository.ScoresRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ScoresService {

    private final ScoresRepository scoresRepository;
    private final GymnastRepository gymnastRepository;
    private final MeetRepository meetRepository;
    private final MeetEntryRepository meetEntryRepository;

    public ScoresService(ScoresRepository scoresRepository,
                         GymnastRepository gymnastRepository,
                         MeetRepository meetRepository,
                         MeetEntryRepository meetEntryRepository) {
        this.scoresRepository = scoresRepository;
        this.gymnastRepository = gymnastRepository;
        this.meetRepository = meetRepository;
        this.meetEntryRepository = meetEntryRepository;
    }

    public Scores createScore(ScoresDTO dto, AppUser currentUser) {

        Gymnast gymnast = findGymnast(dto.getGymnastId());
        Meet meet = findMeet(dto.getMeetId());
        requireMeetEntry(gymnast.getId(), meet.getId());

        if (scoresRepository.existsByGymnast_IdAndMeet_IdAndEvent(
                gymnast.getId(), meet.getId(), dto.getEvent())) {
            throw new DuplicateResourceException(
                    "A score for this gymnast, meet, and event already exists"
            );
        }

        Scores score = new Scores();
        score.setValue(dto.getValue());
        score.setEvent(dto.getEvent());
        score.setGymnast(gymnast);
        score.setMeet(meet);
        score.setEnteredBy(currentUser);

        return scoresRepository.save(score);
    }

    public Scores getScoreById(Long id) {
        return scoresRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Score not found"));
    }

    // The user who edits a score becomes the "entered by" name shown in the app.
    public Scores updateScore(Long id, ScoresDTO dto, AppUser currentUser) {

        Scores score = getScoreById(id);

        Gymnast gymnast = findGymnast(dto.getGymnastId());
        Meet meet = findMeet(dto.getMeetId());
        requireMeetEntry(gymnast.getId(), meet.getId());

        boolean duplicateExists = scoresRepository.existsByGymnast_IdAndMeet_IdAndEvent(
                gymnast.getId(), meet.getId(), dto.getEvent());

        if (duplicateExists && !isSameScore(score, dto)) {
            throw new DuplicateResourceException(
                    "A score for this gymnast, meet, and event already exists"
            );
        }

        score.setValue(dto.getValue());
        score.setEvent(dto.getEvent());
        score.setGymnast(gymnast);
        score.setMeet(meet);
        score.setEnteredBy(currentUser);

        return scoresRepository.save(score);
    }

    private boolean isSameScore(Scores score, ScoresDTO dto) {
        return score.getGymnast().getId().equals(dto.getGymnastId())
                && score.getMeet().getId().equals(dto.getMeetId())
                && score.getEvent() == dto.getEvent();
    }

    public void deleteScore(Long id) {
        Scores score = getScoreById(id);
        scoresRepository.delete(score);
    }

    public List<Scores> getAllScores() {
        return scoresRepository.findAll();
    }

    public List<Scores> getScoresByGym(String gymName) {
        return scoresRepository.findByGymnast_Gym_Name(gymName);
    }

    // Season history for one gymnast, ordered by meet date
    public List<Scores> getScoresByGymnast(Long gymnastId) {
        return scoresRepository.findByGymnast_IdOrderByMeet_DateAsc(gymnastId);
    }

    private void requireMeetEntry(Long gymnastId, Long meetId) {
        if (!meetEntryRepository.existsByGymnast_IdAndMeet_Id(gymnastId, meetId)) {
            throw new BusinessRuleException(
                    "This gymnast must be entered in the meet before scores can be added"
            );
        }
    }

    private Gymnast findGymnast(Long gymnastId) {
        return gymnastRepository.findById(gymnastId)
                .orElseThrow(() -> new ResourceNotFoundException("Gymnast not found"));
    }

    private Meet findMeet(Long meetId) {
        return meetRepository.findById(meetId)
                .orElseThrow(() -> new ResourceNotFoundException("Meet not found"));
    }
}
