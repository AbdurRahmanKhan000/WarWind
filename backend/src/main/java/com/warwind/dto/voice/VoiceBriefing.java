package com.warwind.dto.voice;

import java.time.Instant;
import java.util.List;

public record VoiceBriefing(
        String title,
        String briefing,
        List<String> alerts,
        Instant generatedAt
) {
}

