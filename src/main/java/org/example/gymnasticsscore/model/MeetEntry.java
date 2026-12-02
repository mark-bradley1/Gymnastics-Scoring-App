package org.example.gymnasticsscore.model;

import jakarta.persistence.*;

/**
 * Registers a gymnast in a specific meet.
 * The group a gymnast competes in is derived from their level
 * (the same as the general level on Gymnast).
 *
 * TODO: add the age group once the age group rules are defined.
 */
@Entity
@Table(
        name = "meet_entry",
        uniqueConstraints = @UniqueConstraint(columnNames = {"gymnast_id", "meet_id"})
)
public class MeetEntry {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "gymnast_id", nullable = false)
    private Gymnast gymnast;

    @ManyToOne(optional = false)
    @JoinColumn(name = "meet_id", nullable = false)
    private Meet meet;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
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
}
