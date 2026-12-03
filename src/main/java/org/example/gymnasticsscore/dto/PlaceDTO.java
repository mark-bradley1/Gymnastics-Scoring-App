package org.example.gymnasticsscore.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

// Sets or clears a place for a gymnast in a meet.
// event is empty for the all-around place. A null place clears it, so the calculated place shows again.
public class PlaceDTO {

    @NotNull(message = "Gymnast ID is required")
    private Long gymnastId;

    private String event;

    @Min(value = 1, message = "Place must be 1 or more")
    @Max(value = 999, message = "Place must be 999 or less")
    private Integer place;

    public Long getGymnastId() {
        return gymnastId;
    }

    public void setGymnastId(Long gymnastId) {
        this.gymnastId = gymnastId;
    }

    public String getEvent() {
        return event;
    }

    public void setEvent(String event) {
        this.event = event;
    }

    public Integer getPlace() {
        return place;
    }

    public void setPlace(Integer place) {
        this.place = place;
    }
}
