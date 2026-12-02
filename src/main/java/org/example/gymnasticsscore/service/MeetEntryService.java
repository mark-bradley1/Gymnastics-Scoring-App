package org.example.gymnasticsscore.service;

import org.example.gymnasticsscore.dto.MeetEntryDTO;
import org.example.gymnasticsscore.exception.DuplicateResourceException;
import org.example.gymnasticsscore.exception.ResourceNotFoundException;
import org.example.gymnasticsscore.model.Gymnast;
import org.example.gymnasticsscore.model.Meet;
import org.example.gymnasticsscore.model.MeetEntry;
import org.example.gymnasticsscore.repository.GymnastRepository;
import org.example.gymnasticsscore.repository.MeetEntryRepository;
import org.example.gymnasticsscore.repository.MeetRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class MeetEntryService {

    private static final String DUPLICATE_MESSAGE =
            "This gymnast is already entered in this meet";

    private final MeetEntryRepository meetEntryRepository;
    private final GymnastRepository gymnastRepository;
    private final MeetRepository meetRepository;

    public MeetEntryService(MeetEntryRepository meetEntryRepository,
                            GymnastRepository gymnastRepository,
                            MeetRepository meetRepository) {
        this.meetEntryRepository = meetEntryRepository;
        this.gymnastRepository = gymnastRepository;
        this.meetRepository = meetRepository;
    }

    public MeetEntry createMeetEntry(MeetEntryDTO dto) {

        Gymnast gymnast = findGymnast(dto.getGymnastId());
        Meet meet = findMeet(dto.getMeetId());

        if (meetEntryRepository.existsByGymnast_IdAndMeet_Id(gymnast.getId(), meet.getId())) {
            throw new DuplicateResourceException(DUPLICATE_MESSAGE);
        }

        MeetEntry entry = new MeetEntry();
        entry.setGymnast(gymnast);
        entry.setMeet(meet);

        return meetEntryRepository.save(entry);
    }

    public List<MeetEntry> getMeetEntries(Long meetId) {
        if (meetId == null) {
            return meetEntryRepository.findAll();
        }
        return meetEntryRepository.findByMeet_Id(meetId);
    }

    public MeetEntry getMeetEntry(Long id) {
        return meetEntryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Meet entry not found"));
    }

    public MeetEntry updateMeetEntry(Long id, MeetEntryDTO dto) {

        MeetEntry entry = getMeetEntry(id);

        Gymnast gymnast = findGymnast(dto.getGymnastId());
        Meet meet = findMeet(dto.getMeetId());

        if (meetEntryRepository.existsByGymnast_IdAndMeet_IdAndIdNot(
                gymnast.getId(), meet.getId(), id)) {
            throw new DuplicateResourceException(DUPLICATE_MESSAGE);
        }

        entry.setGymnast(gymnast);
        entry.setMeet(meet);

        return meetEntryRepository.save(entry);
    }

    public void deleteMeetEntry(Long id) {
        MeetEntry entry = getMeetEntry(id);
        meetEntryRepository.delete(entry);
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
