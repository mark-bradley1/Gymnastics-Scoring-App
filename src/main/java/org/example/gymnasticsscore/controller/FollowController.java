package org.example.gymnasticsscore.controller;

import org.example.gymnasticsscore.service.AppUserService;
import org.example.gymnasticsscore.service.FollowService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

// Any signed-in user can follow any gymnast. Followed gymnasts show at the top of the app's lists.
@RestController
@RequestMapping("/follows")
public class FollowController {

    private final FollowService followService;
    private final AppUserService appUserService;

    public FollowController(FollowService followService, AppUserService appUserService) {
        this.followService = followService;
        this.appUserService = appUserService;
    }

    // IDs of the gymnasts the signed-in user follows
    @GetMapping
    public List<Long> getFollowedGymnastIds(Authentication authentication) {
        return followService.getFollowedGymnastIds(appUserService.getCurrentUser(authentication));
    }

    @PutMapping("/{gymnastId}")
    public void follow(@PathVariable Long gymnastId, Authentication authentication) {
        followService.follow(gymnastId, appUserService.getCurrentUser(authentication));
    }

    @DeleteMapping("/{gymnastId}")
    public void unfollow(@PathVariable Long gymnastId, Authentication authentication) {
        followService.unfollow(gymnastId, appUserService.getCurrentUser(authentication));
    }
}
