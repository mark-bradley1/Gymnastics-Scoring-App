package org.example.gymnasticsscore.model;

import jakarta.persistence.*;

/**
 * A signed-in user following a gymnast. Followed gymnasts show at the top of the lists in the app.
 */
@Entity
@Table(
        name = "gymnast_follow",
        uniqueConstraints = @UniqueConstraint(columnNames = {"app_user_id", "gymnast_id"})
)
public class GymnastFollow {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "app_user_id", nullable = false)
    private AppUser appUser;

    @ManyToOne(optional = false)
    @JoinColumn(name = "gymnast_id", nullable = false)
    private Gymnast gymnast;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public AppUser getAppUser() {
        return appUser;
    }

    public void setAppUser(AppUser appUser) {
        this.appUser = appUser;
    }

    public Gymnast getGymnast() {
        return gymnast;
    }

    public void setGymnast(Gymnast gymnast) {
        this.gymnast = gymnast;
    }
}
