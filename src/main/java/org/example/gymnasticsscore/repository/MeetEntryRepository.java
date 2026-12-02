package org.example.gymnasticsscore.repository;

import org.example.gymnasticsscore.model.MeetEntry;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MeetEntryRepository extends JpaRepository<MeetEntry, Long> {

    List<MeetEntry> findByMeet_Id(Long meetId);

    boolean existsByGymnast_IdAndMeet_Id(Long gymnastId, Long meetId);

    boolean existsByGymnast_IdAndMeet_IdAndIdNot(Long gymnastId, Long meetId, Long id);
}
