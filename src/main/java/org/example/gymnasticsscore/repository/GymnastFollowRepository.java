package org.example.gymnasticsscore.repository;

import org.example.gymnasticsscore.model.GymnastFollow;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface GymnastFollowRepository extends JpaRepository<GymnastFollow, Long> {

    List<GymnastFollow> findByAppUser_Id(Long appUserId);

    Optional<GymnastFollow> findByAppUser_IdAndGymnast_Id(Long appUserId, Long gymnastId);

    void deleteByAppUser_IdAndGymnast_Id(Long appUserId, Long gymnastId);

    void deleteByGymnast_Id(Long gymnastId);
}
