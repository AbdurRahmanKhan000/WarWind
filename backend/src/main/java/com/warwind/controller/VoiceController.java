package com.warwind.controller;

import com.warwind.dto.voice.VoiceBriefing;
import com.warwind.service.VoiceBriefingService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/voice")
public class VoiceController {
    private final VoiceBriefingService voiceBriefingService;

    public VoiceController(VoiceBriefingService voiceBriefingService) {
        this.voiceBriefingService = voiceBriefingService;
    }

    @GetMapping("/briefing")
    public VoiceBriefing briefing() {
        return voiceBriefingService.currentBriefing();
    }
}

