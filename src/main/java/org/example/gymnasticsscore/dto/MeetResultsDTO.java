package org.example.gymnasticsscore.dto;

import org.example.gymnasticsscore.model.Event;

import java.util.List;
import java.util.Map;

// Response shape for GET /meets/{id}/results
public final class MeetResultsDTO {

    private MeetResultsDTO() {}

    public record MeetResults(Long meetId, String meetName, List<GroupResults> groups) {}

    // Rankings are calculated separately inside each group
    public record GroupResults(String group, List<GymnastResult> gymnasts) {}

    // allAroundRank is the place to show: the one typed in by hand, or else calculated from scores.
    // It is null when there is no place and no scores yet.
    // enteredAllAroundPlace is the typed-in all-around place (null if none was entered).
    // eventRanks is the place to show per event (typed in or calculated).
    // enteredEventPlaces holds only the places typed in by hand.
    public record GymnastResult(
            Long gymnastId,
            String gymnastName,
            String gender,
            Integer allAroundRank,
            Integer enteredAllAroundPlace,
            double total,
            double average,
            int eventsScored,
            Map<Event, Double> eventScores,
            Map<Event, Integer> eventRanks,
            Map<Event, Integer> enteredEventPlaces) {}
}
