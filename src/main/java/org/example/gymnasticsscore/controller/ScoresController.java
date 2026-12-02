package org.example.gymnasticsscore.controller;

import jakarta.validation.Valid;
import org.example.gymnasticsscore.dto.ScoresDTO;
import org.example.gymnasticsscore.model.Scores;
import org.example.gymnasticsscore.service.AppUserService;
import org.example.gymnasticsscore.service.ScoresService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/scores")
public class ScoresController {

    private final ScoresService scoresService;
    private final AppUserService appUserService;

    public ScoresController(ScoresService scoresService, AppUserService appUserService) {
        this.scoresService = scoresService;
        this.appUserService = appUserService;
    }

    // Every role can enter, change, and delete scores (supporters can do only this)
    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','PARENT','SUPPORTER')")
    public Scores createScore(@Valid @RequestBody ScoresDTO dto, Authentication authentication) {
        return scoresService.createScore(dto, appUserService.getCurrentUser(authentication));
    }

    @GetMapping
    public List<Scores> getAllScores() {
        return scoresService.getAllScores();
    }

    @GetMapping("/gym/{gymName}")
    public List<Scores> getScoresByGym(@PathVariable String gymName) {
        return scoresService.getScoresByGym(gymName);
    }

    // Season history for one gymnast
    @GetMapping("/gymnast/{gymnastId}")
    public List<Scores> getScoresByGymnast(@PathVariable Long gymnastId) {
        return scoresService.getScoresByGymnast(gymnastId);
    }

    @GetMapping("/{id}")
    public Scores getScoreById(@PathVariable Long id) {
        return scoresService.getScoreById(id);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','PARENT','SUPPORTER')")
    public Scores updateScore(
            @PathVariable Long id,
            @Valid @RequestBody ScoresDTO dto,
            Authentication authentication) {

        return scoresService.updateScore(id, dto, appUserService.getCurrentUser(authentication));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','PARENT','SUPPORTER')")
    public void deleteScore(@PathVariable Long id) {
        scoresService.deleteScore(id);
    }
}
