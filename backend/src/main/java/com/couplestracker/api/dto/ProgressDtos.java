package com.couplestracker.api.dto;

import com.couplestracker.domain.model.Mood;

import java.time.LocalDate;
import java.util.List;

public final class ProgressDtos {

    private ProgressDtos() {
    }

    /** Raw counters; the client turns them into seals. recentDays covers the last 7 days. */
    public record ProgressResponse(
            int currentStreak,
            int longestStreak,
            int checkInDays,
            boolean checkedInToday,
            List<LocalDate> recentDays,
            int answers,
            int plans,
            long milestones,
            int encounters,
            int linkedPartners,
            long longestTogetherDays) {
    }

    public record RecapResponse(
            int year,
            int checkInDays,
            int longestStreak,
            Mood topMood,
            int topMoodCount,
            int plans,
            int encounters,
            int milestones,
            int answers) {
    }
}
