package org.example.gymnasticsscore.model;

import jakarta.persistence.*;

/**
 * A place someone typed in for a gymnast in a meet. It replaces the place calculated from scores.
 * event is null for the all-around place.
 */
@Entity
@Table(
        name = "manual_place",
        uniqueConstraints = @UniqueConstraint(columnNames = {"meet_entry_id", "event"})
)
public class ManualPlace {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "meet_entry_id", nullable = false)
    private MeetEntry meetEntry;

    // Null means the all-around place
    @Enumerated(EnumType.STRING)
    private Event event;

    @Column(nullable = false)
    private int place;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public MeetEntry getMeetEntry() {
        return meetEntry;
    }

    public void setMeetEntry(MeetEntry meetEntry) {
        this.meetEntry = meetEntry;
    }

    public Event getEvent() {
        return event;
    }

    public void setEvent(Event event) {
        this.event = event;
    }

    public int getPlace() {
        return place;
    }

    public void setPlace(int place) {
        this.place = place;
    }
}
