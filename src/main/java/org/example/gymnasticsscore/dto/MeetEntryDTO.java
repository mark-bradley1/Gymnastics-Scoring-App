package org.example.gymnasticsscore.dto;

import jakarta.validation.constraints.NotNull;

public class MeetEntryDTO {

    @NotNull(message = "Gymnast ID is required")
    private Long gymnastId;

    @NotNull(message = "Meet ID is required")
    private Long meetId;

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
