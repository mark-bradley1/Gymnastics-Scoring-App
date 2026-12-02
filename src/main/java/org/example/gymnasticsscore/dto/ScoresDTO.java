package org.example.gymnasticsscore.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import org.example.gymnasticsscore.model.Event;

public class ScoresDTO {

    @DecimalMin(value = "0.0", message = "Score must be 0 or more")
    @DecimalMax(value = "10.0", message = "Score must be 10 or less")
    private double value;

    @NotNull(message = "Event is required")
    private Event event;

    @NotNull(message = "Gymnast ID is required")
    private Long gymnastId;

    @NotNull(message = "Meet ID is required")
    private Long meetId;

    public double getValue() {
        return value;
    }

    public void setValue(double value) {
        this.value = value;
    }

    public Event getEvent() {
        return event;
    }

    public void setEvent(Event event) {
        this.event = event;
    }

    public Long getGymnastId() {
        return gymnastId;
    }

    public void setGymnastId(Long gymnastId) {
        this.gymnastId = gymnastId;
    }

    public Long getMeetId() {
        return meetId;
    }

    public void setMeetId(Long meetId) {
        this.meetId = meetId;
    }
}
