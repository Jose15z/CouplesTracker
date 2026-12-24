package com.couplestracker.domain.service;

import org.junit.jupiter.api.Test;

import java.time.LocalDate;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class StreakCalculatorTest {

    private static final LocalDate TODAY = LocalDate.of(2026, 3, 2);

    @Test
    void emptyHasNoStreak() {
        assertThat(StreakCalculator.current(List.of(), TODAY)).isZero();
        assertThat(StreakCalculator.longest(List.of())).isZero();
    }

    @Test
    void countsAcrossMonthsAndIgnoresOrderAndDuplicates() {
        var days = List.of(TODAY, TODAY.minusDays(2), TODAY.minusDays(1), TODAY);
        assertThat(StreakCalculator.current(days, TODAY)).isEqualTo(3);
    }

    @Test
    void staysAliveUntilTheEndOfTheNextDay() {
        assertThat(StreakCalculator.current(List.of(TODAY.minusDays(1), TODAY.minusDays(2)), TODAY)).isEqualTo(2);
        assertThat(StreakCalculator.current(List.of(TODAY.minusDays(2)), TODAY)).isZero();
    }

    @Test
    void longestSurvivesABreak() {
        var days = List.of(TODAY, TODAY.minusDays(5), TODAY.minusDays(6), TODAY.minusDays(7));
        assertThat(StreakCalculator.longest(days)).isEqualTo(3);
        assertThat(StreakCalculator.current(days, TODAY)).isEqualTo(1);
    }
}
