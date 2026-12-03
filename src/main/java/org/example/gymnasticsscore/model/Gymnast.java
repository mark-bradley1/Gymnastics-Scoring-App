package org.example.gymnasticsscore.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;

import java.time.LocalDate;
import java.time.Period;
import java.util.LinkedHashSet;
import java.util.Set;

@Entity
public class Gymnast {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String firstName;

    @Column(nullable = false)
    private String lastName;

    // Stored as a birth date. Age is worked out from it (see getAge), so it stays correct each year.
    private LocalDate birthDate;
    private String level;
    private String gender;

    @ManyToOne
    @JoinColumn(name = "gym_id")
    private Gym gym;

    // Parents linked to this gymnast (usually two). Any linked parent, or an admin, can change the gymnast.
    @ManyToMany
    @JoinTable(
            name = "gymnast_parent",
            joinColumns = @JoinColumn(name = "gymnast_id"),
            inverseJoinColumns = @JoinColumn(name = "parent_id")
    )
    @JsonIgnoreProperties({"email", "role"})
    private Set<AppUser> parents = new LinkedHashSet<>();

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getFirstName() {
        return firstName;
    }

    public void setFirstName(String firstName) {
        this.firstName = firstName;
    }

    public String getLastName() {
        return lastName;
    }

    public void setLastName(String lastName) {
        this.lastName = lastName;
    }

    // Full name for display, e.g. "Ava Brooks"
    public String getName() {
        return firstName + " " + lastName;
    }

    public LocalDate getBirthDate() {
        return birthDate;
    }

    public void setBirthDate(LocalDate birthDate) {
        this.birthDate = birthDate;
    }

    // Age today, calculated from the birth date. Null when no birth date is set.
    public Integer getAge() {
        return birthDate == null ? null : Period.between(birthDate, LocalDate.now()).getYears();
    }

    public String getLevel() {
        return level;
    }

    public void setLevel(String level) {
        this.level = level;
    }

    public String getGender() {
        return gender;
    }

    public void setGender(String gender) {
        this.gender = gender;
    }

    public Gym getGym() {
        return gym;
    }

    public void setGym(Gym gym) {
        this.gym = gym;
    }

    public Set<AppUser> getParents() {
        return parents;
    }

    public void setParents(Set<AppUser> parents) {
        this.parents = parents;
    }
}
