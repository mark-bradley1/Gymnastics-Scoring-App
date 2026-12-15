package org.example.gymnasticsscore.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.util.List;

@Entity
public class Gym {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;

    // Optional short form used in lists, e.g. "SLGC" for "Saint Louis Gym Center"
    private String abbreviation;

    // The account that added the gym. Its parent can change it; null for gyms added before this was tracked.
    private Long createdById;

    @OneToMany(mappedBy = "gym")
    @JsonIgnore
    private List<Gymnast> gymnasts;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getAbbreviation() {
        return abbreviation;
    }

    public void setAbbreviation(String abbreviation) {
        this.abbreviation = abbreviation;
    }

    public Long getCreatedById() {
        return createdById;
    }

    public void setCreatedById(Long createdById) {
        this.createdById = createdById;
    }

    public List<Gymnast> getGymnasts() {
        return gymnasts;
    }

    public void setGymnasts(List<Gymnast> gymnasts) {
        this.gymnasts = gymnasts;
    }
}
