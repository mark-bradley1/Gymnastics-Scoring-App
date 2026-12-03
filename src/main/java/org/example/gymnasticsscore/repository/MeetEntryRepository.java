package org.example.gymnasticsscore.repository;

import org.example.gymnasticsscore.model.MeetEntry;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface MeetEntryRepository extends JpaRepository<MeetEntry, Long> {

    List<MeetEntry> findByMeet_Id(Long meetId);

    Optional<MeetEntry> findByMeet_IdAndGymnast_Id(Long meetId, Long gymnastId);

    boolean existsByGymnast_IdAndMeet_Id(Long gymnastId, Long meetId);

    boolean existsByGymnast_IdAndMeet_IdAndIdNot(Long gymnastId, Long meetId, Long id);
}
