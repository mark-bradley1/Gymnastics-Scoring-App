package org.example.gymnasticsscore.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;

@Entity
@Table(name = "scores")
public class Scores {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private double value;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Event event;

    @ManyToOne
    @JoinColumn(name = "gymnast_id", nullable = false)
    private Gymnast gymnast;

    @ManyToOne
    @JoinColumn(name = "meet_id", nullable = false)
    private Meet meet;

    // The parent who entered (or last edited) this score
    @ManyToOne
    @JoinColumn(name = "entered_by_id")
    @JsonIgnoreProperties({"email", "role"})
    private AppUser enteredBy;

    public Scores() {}

    public Scores(double value, Event event, Gymnast gymnast, Meet meet) {
        this.value = value;
        this.event = event;
        this.gymnast = gymnast;
        this.meet = meet;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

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

    public Gymnast getGymnast() {
        return gymnast;
    }

    public void setGymnast(Gymnast gymnast) {
        this.gymnast = gymnast;
    }

    public Meet getMeet() {
        return meet;
    }

    public void setMeet(Meet meet) {
        this.meet = meet;
    }

    public AppUser getEnteredBy() {
        return enteredBy;
    }

    public void setEnteredBy(AppUser enteredBy) {
        this.enteredBy = enteredBy;
    }

    // True when someone who isn't one of the gymnast's linked parents entered this score.
    // Serialized as "enteredOutsideOwnership" so the app can show a note.
    public boolean isEnteredOutsideOwnership() {
        if (gymnast == null || enteredBy == null) {
            return false;
        }
        return gymnast.getParents().stream()
                .noneMatch(parent -> parent.getId().equals(enteredBy.getId()));
    }
}
