package org.example.gymnasticsscore.service;

import org.example.gymnasticsscore.exception.ResourceNotFoundException;
import org.example.gymnasticsscore.model.AppUser;
import org.example.gymnasticsscore.model.Gymnast;
import org.example.gymnasticsscore.model.GymnastFollow;
import org.example.gymnasticsscore.repository.GymnastFollowRepository;
import org.example.gymnasticsscore.repository.GymnastRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class FollowService {

    private final GymnastFollowRepository followRepository;
    private final GymnastRepository gymnastRepository;

    public FollowService(GymnastFollowRepository followRepository, GymnastRepository gymnastRepository) {
        this.followRepository = followRepository;
        this.gymnastRepository = gymnastRepository;
    }

    // IDs of the gymnasts this user follows
    public List<Long> getFollowedGymnastIds(AppUser user) {
        return followRepository.findByAppUser_Id(user.getId()).stream()
                .map(follow -> follow.getGymnast().getId())
                .toList();
    }

    // Following someone you already follow does nothing
    @Transactional
    public void follow(Long gymnastId, AppUser user) {
        Gymnast gymnast = gymnastRepository.findById(gymnastId)
                .orElseThrow(() -> new ResourceNotFoundException("Gymnast not found"));

        if (followRepository.findByAppUser_IdAndGymnast_Id(user.getId(), gymnastId).isPresent()) {
            return;
        }

        GymnastFollow follow = new GymnastFollow();
        follow.setAppUser(user);
        follow.setGymnast(gymnast);
        followRepository.save(follow);
    }

    // Unfollowing someone you don't follow does nothing
    @Transactional
    public void unfollow(Long gymnastId, AppUser user) {
        followRepository.deleteByAppUser_IdAndGymnast_Id(user.getId(), gymnastId);
    }
}
