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

    // allAroundRank is null when the gymnast has no scores yet
    // eventRanks only includes events the gymnast has scored
    public record GymnastResult(
            Long gymnastId,
            String gymnastName,
            Integer allAroundRank,
            double total,
            double average,
            int eventsScored,
            Map<Event, Double> eventScores,
            Map<Event, Integer> eventRanks) {}
}
