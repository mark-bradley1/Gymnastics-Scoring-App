package org.example.gymnasticsscore.service;

import org.example.gymnasticsscore.dto.MeetResultsDTO.GroupResults;
import org.example.gymnasticsscore.dto.MeetResultsDTO.GymnastResult;
import org.example.gymnasticsscore.dto.MeetResultsDTO.MeetResults;
import org.example.gymnasticsscore.exception.ResourceNotFoundException;
import org.example.gymnasticsscore.model.Event;
import org.example.gymnasticsscore.model.Gymnast;
import org.example.gymnasticsscore.model.ManualPlace;
import org.example.gymnasticsscore.model.Meet;
import org.example.gymnasticsscore.model.MeetEntry;
import org.example.gymnasticsscore.model.Scores;
import org.example.gymnasticsscore.repository.ManualPlaceRepository;
import org.example.gymnasticsscore.repository.MeetEntryRepository;
import org.example.gymnasticsscore.repository.MeetRepository;
import org.example.gymnasticsscore.repository.ScoresRepository;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.EnumMap;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;

@Service
public class ResultsService {

    private final MeetRepository meetRepository;
    private final MeetEntryRepository meetEntryRepository;
    private final ScoresRepository scoresRepository;
    private final ManualPlaceRepository manualPlaceRepository;

    public ResultsService(MeetRepository meetRepository,
                          MeetEntryRepository meetEntryRepository,
                          ScoresRepository scoresRepository,
                          ManualPlaceRepository manualPlaceRepository) {
        this.meetRepository = meetRepository;
        this.meetEntryRepository = meetEntryRepository;
        this.scoresRepository = scoresRepository;
        this.manualPlaceRepository = manualPlaceRepository;
    }

    public MeetResults getMeetResults(Long meetId) {

        Meet meet = meetRepository.findById(meetId)
                .orElseThrow(() -> new ResourceNotFoundException("Meet not found"));

        // Collect each gymnast's scores for this meet
        Map<Long, Map<Event, Double>> scoresByGymnast = new HashMap<>();
        for (Scores score : scoresRepository.findByMeet_Id(meetId)) {
            scoresByGymnast
                    .computeIfAbsent(score.getGymnast().getId(), id -> new EnumMap<>(Event.class))
                    .put(score.getEvent(), score.getValue());
        }

        // Collect the places typed in by hand, keyed by gymnast
        Map<Long, Integer> enteredAllAround = new HashMap<>();
        Map<Long, Map<Event, Integer>> enteredEvents = new HashMap<>();
        for (ManualPlace place : manualPlaceRepository.findByMeetEntry_Meet_Id(meetId)) {
            Long gymnastId = place.getMeetEntry().getGymnast().getId();
            if (place.getEvent() == null) {
                enteredAllAround.put(gymnastId, place.getPlace());
            } else {
                enteredEvents
                        .computeIfAbsent(gymnastId, id -> new EnumMap<>(Event.class))
                        .put(place.getEvent(), place.getPlace());
            }
        }

        // Build one row per entered gymnast, bucketed by group (sorted by group name)
        Map<String, List<Row>> rowsByGroup = new TreeMap<>();
        for (MeetEntry entry : meetEntryRepository.findByMeet_Id(meetId)) {
            Gymnast gymnast = entry.getGymnast();
            Long gymnastId = gymnast.getId();
            Map<Event, Double> eventScores =
                    scoresByGymnast.getOrDefault(gymnastId, new EnumMap<>(Event.class));

            double total = eventScores.values().stream().mapToDouble(Double::doubleValue).sum();
            double average = eventScores.isEmpty() ? 0 : total / eventScores.size();

            rowsByGroup
                    .computeIfAbsent(groupName(gymnast), key -> new ArrayList<>())
                    .add(new Row(
                            gymnast,
                            eventScores,
                            total,
                            average,
                            enteredAllAround.get(gymnastId),
                            enteredEvents.getOrDefault(gymnastId, new EnumMap<>(Event.class))));
        }

        List<GroupResults> groups = new ArrayList<>();
        for (Map.Entry<String, List<Row>> group : rowsByGroup.entrySet()) {
            groups.add(new GroupResults(group.getKey(), rankGroup(group.getValue())));
        }

        return new MeetResults(meet.getId(), meet.getName(), groups);
    }

    // Ranks gymnasts against only the others in the same group.
    // A place typed in by hand replaces the place calculated from scores.
    private List<GymnastResult> rankGroup(List<Row> rows) {
        List<GymnastResult> results = new ArrayList<>();

        for (Row row : rows) {
            Integer calculatedAllAround = null;
            if (!row.eventScores().isEmpty()) {
                // Competition ranking: ties share a rank
                calculatedAllAround = 1 + (int) rows.stream()
                        .filter(other -> !other.eventScores().isEmpty() && other.total() > row.total())
                        .count();
            }
            Integer allAroundRank = row.enteredAllAround() != null
                    ? row.enteredAllAround()
                    : calculatedAllAround;

            Map<Event, Integer> eventRanks = new EnumMap<>(Event.class);
            for (Map.Entry<Event, Double> scored : row.eventScores().entrySet()) {
                Event event = scored.getKey();
                double value = scored.getValue();

                long higher = rows.stream()
                        .filter(other -> {
                            Double otherValue = other.eventScores().get(event);
                            return otherValue != null && otherValue > value;
                        })
                        .count();

                eventRanks.put(event, 1 + (int) higher);
            }
            // Places typed in by hand win, including events the gymnast has no score for yet
            eventRanks.putAll(row.enteredEvents());

            results.add(new GymnastResult(
                    row.gymnast().getId(),
                    row.gymnast().getName(),
                    row.gymnast().getGender(),
                    allAroundRank,
                    row.enteredAllAround(),
                    row.total(),
                    row.average(),
                    row.eventScores().size(),
                    row.eventScores(),
                    eventRanks,
                    row.enteredEvents()));
        }

        // Places first (gymnasts with no place go last), then total, then name
        results.sort(Comparator.comparing(GymnastResult::allAroundRank,
                        Comparator.nullsLast(Comparator.<Integer>naturalOrder()))
                .thenComparing(Comparator.comparingDouble(GymnastResult::total).reversed())
                .thenComparing(GymnastResult::gymnastName));
        return results;
    }

    // Group is currently the gymnast's level. Age group will be added when its rules are defined.
    private String groupName(Gymnast gymnast) {
        String level = gymnast.getLevel();
        return (level == null || level.isBlank()) ? "Unassigned" : level.trim();
    }

    private record Row(
            Gymnast gymnast,
            Map<Event, Double> eventScores,
            double total,
            double average,
            Integer enteredAllAround,
            Map<Event, Integer> enteredEvents) {}
}
