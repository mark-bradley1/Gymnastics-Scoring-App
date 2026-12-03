package org.example.gymnasticsscore.service;

import org.example.gymnasticsscore.dto.PlaceDTO;
import org.example.gymnasticsscore.exception.BusinessRuleException;
import org.example.gymnasticsscore.exception.ResourceNotFoundException;
import org.example.gymnasticsscore.model.Event;
import org.example.gymnasticsscore.model.ManualPlace;
import org.example.gymnasticsscore.model.MeetEntry;
import org.example.gymnasticsscore.repository.ManualPlaceRepository;
import org.example.gymnasticsscore.repository.MeetEntryRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PlacementService {

    private final MeetEntryRepository meetEntryRepository;
    private final ManualPlaceRepository manualPlaceRepository;

    public PlacementService(MeetEntryRepository meetEntryRepository,
                            ManualPlaceRepository manualPlaceRepository) {
        this.meetEntryRepository = meetEntryRepository;
        this.manualPlaceRepository = manualPlaceRepository;
    }

    // Saves the place typed in for one gymnast (all-around or one event). A null place clears it.
    @Transactional
    public void setPlace(Long meetId, PlaceDTO dto) {
        MeetEntry entry = meetEntryRepository.findByMeet_IdAndGymnast_Id(meetId, dto.getGymnastId())
                .orElseThrow(() -> new ResourceNotFoundException("That gymnast isn't entered in this meet"));
        Event event = parseEvent(dto.getEvent());

        ManualPlace existing = manualPlaceRepository.findByMeetEntry_Id(entry.getId()).stream()
                .filter(place -> place.getEvent() == event)
                .findFirst()
                .orElse(null);

        if (dto.getPlace() == null) {
            if (existing != null) {
                manualPlaceRepository.delete(existing);
            }
            return;
        }

        ManualPlace place = existing;
        if (place == null) {
            place = new ManualPlace();
            place.setMeetEntry(entry);
            place.setEvent(event);
        }
        place.setPlace(dto.getPlace());
        manualPlaceRepository.save(place);
    }

    // Empty means the all-around place
    private Event parseEvent(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        try {
            return Event.valueOf(value.trim());
        } catch (IllegalArgumentException e) {
            throw new BusinessRuleException("Unknown event: " + value);
        }
    }
}
