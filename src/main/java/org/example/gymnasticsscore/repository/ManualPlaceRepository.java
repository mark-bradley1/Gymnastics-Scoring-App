package org.example.gymnasticsscore.repository;

import org.example.gymnasticsscore.model.ManualPlace;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ManualPlaceRepository extends JpaRepository<ManualPlace, Long> {

    List<ManualPlace> findByMeetEntry_Meet_Id(Long meetId);

    List<ManualPlace> findByMeetEntry_Id(Long meetEntryId);
}
