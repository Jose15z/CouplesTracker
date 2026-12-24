package com.couplestracker.domain.service;

import java.time.LocalDate;
import java.util.Collection;
import java.util.NavigableSet;
import java.util.TreeSet;

/** Runs of consecutive days. Pure: no clock, no persistence. */
public final class StreakCalculator {

    private StreakCalculator() {
    }

    /**
     * Length of the run that is still alive. A run ending yesterday counts:
     * the person has until midnight to extend it.
     */
    public static int current(Collection<LocalDate> days, LocalDate today) {
        NavigableSet<LocalDate> set = new TreeSet<>(days);
        LocalDate cursor = set.contains(today) ? today : today.minusDays(1);
        int length = 0;
        while (set.contains(cursor)) {
            length++;
            cursor = cursor.minusDays(1);
        }
        return length;
    }

    public static int longest(Collection<LocalDate> days) {
        int best = 0;
        int run = 0;
        LocalDate previous = null;
        for (LocalDate day : new TreeSet<>(days)) {
            run = previous != null && previous.plusDays(1).equals(day) ? run + 1 : 1;
            best = Math.max(best, run);
            previous = day;
        }
        return best;
    }
}
