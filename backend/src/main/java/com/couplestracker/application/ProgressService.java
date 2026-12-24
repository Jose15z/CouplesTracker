package com.couplestracker.application;

import com.couplestracker.api.dto.ProgressDtos.ProgressResponse;
import com.couplestracker.api.dto.ProgressDtos.RecapResponse;
import com.couplestracker.domain.model.Mood;
import com.couplestracker.domain.model.Partner;
import com.couplestracker.domain.model.Relationship;
import com.couplestracker.domain.model.RelationshipCheckIn;
import com.couplestracker.domain.service.StreakCalculator;
import com.couplestracker.repository.DailyAnswerRepository;
import com.couplestracker.repository.DatePlanRepository;
import com.couplestracker.repository.EncounterRepository;
import com.couplestracker.repository.PartnerRepository;
import com.couplestracker.repository.RelationshipCheckInRepository;
import com.couplestracker.repository.RelationshipMilestoneRepository;
import com.couplestracker.repository.RelationshipRepository;
import com.couplestracker.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.DateTimeException;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.temporal.ChronoUnit;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

/** Streaks, seal counters and the yearly recap. Private to their owner. */
@Service
public class ProgressService {

    private final RelationshipCheckInRepository checkInRepository;
    private final DailyAnswerRepository answerRepository;
    private final DatePlanRepository planRepository;
    private final EncounterRepository encounterRepository;
    private final RelationshipMilestoneRepository milestoneRepository;
    private final RelationshipRepository relationshipRepository;
    private final PartnerRepository partnerRepository;
    private final UserRepository userRepository;

    public ProgressService(RelationshipCheckInRepository checkInRepository,
                           DailyAnswerRepository answerRepository,
                           DatePlanRepository planRepository,
                           EncounterRepository encounterRepository,
                           RelationshipMilestoneRepository milestoneRepository,
                           RelationshipRepository relationshipRepository,
                           PartnerRepository partnerRepository,
                           UserRepository userRepository) {
        this.checkInRepository = checkInRepository;
        this.answerRepository = answerRepository;
        this.planRepository = planRepository;
        this.encounterRepository = encounterRepository;
        this.milestoneRepository = milestoneRepository;
        this.relationshipRepository = relationshipRepository;
        this.partnerRepository = partnerRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public ProgressResponse me(UUID userId) {
        List<LocalDate> days = checkInDays(checkInRepository.findByAuthorUserIdOrderByCheckInDateDesc(userId));
        LocalDate today = todayOf(userId, days);
        long together = relationshipRepository.findAllByOwner(userId).stream()
                .filter(r -> r.togetherSince() != null)
                .mapToLong(r -> ChronoUnit.DAYS.between(r.togetherSince(), endOf(r, today)))
                .max().orElse(0);
        long linked = partnerRepository.findByOwnerUserIdAndDeletedAtIsNullOrderByCreatedAtDesc(userId).stream()
                .filter(p -> p.getLinkedUserId() != null).count()
                + partnerRepository.findByLinkedUserIdAndDeletedAtIsNull(userId).size();
        return new ProgressResponse(
                StreakCalculator.current(days, today),
                StreakCalculator.longest(days),
                days.size(),
                days.contains(today),
                days.stream().filter(d -> d.isAfter(today.minusDays(7))).toList(),
                answerRepository.findByAuthorUserIdOrderByAnswerDateDesc(userId).size(),
                planRepository.findByOwnerUserIdOrderByDateAsc(userId).size(),
                milestoneRepository.countByOwner(userId),
                encounterRepository.findByOwnerUserIdOrderByDateAscCreatedAtAscIdAsc(userId).size(),
                (int) linked,
                Math.max(0, together));
    }

    @Transactional(readOnly = true)
    public RecapResponse recap(UUID userId, int year) {
        LocalDate from = LocalDate.of(year, 1, 1);
        LocalDate to = LocalDate.of(year, 12, 31);
        List<RelationshipCheckIn> checkIns =
                checkInRepository.findByAuthorUserIdAndCheckInDateBetween(userId, from, to);
        List<LocalDate> days = checkInDays(checkIns);
        Map.Entry<Mood, Long> top = checkIns.stream()
                .collect(Collectors.groupingBy(RelationshipCheckIn::getMood, Collectors.counting()))
                .entrySet().stream()
                .max(Map.Entry.<Mood, Long>comparingByValue()
                        .thenComparing(Map.Entry.comparingByKey(Comparator.reverseOrder())))
                .orElse(null);
        // Only what already happened: a plan for next week is not a memory yet.
        LocalDate until = to.isAfter(LocalDate.now()) ? LocalDate.now() : to;
        long milestones = partnerRepository.findByOwnerUserIdAndDeletedAtIsNullOrderByCreatedAtDesc(userId).stream()
                .map(Partner::getId)
                .flatMap(id -> milestoneRepository.findByPartnerIdOrderByDateDesc(id).stream())
                .filter(m -> m.getDate().getYear() == year && !m.getDate().isAfter(until))
                .count();
        return new RecapResponse(
                year,
                days.size(),
                StreakCalculator.longest(days),
                top == null ? null : top.getKey(),
                top == null ? 0 : top.getValue().intValue(),
                until.isBefore(from) ? 0
                        : planRepository.findByOwnerUserIdAndDateBetweenOrderByDateAscStartTimeAsc(userId, from, until).size(),
                encounterRepository.findByOwnerUserIdAndDateBetweenOrderByDateAscCreatedAtAsc(userId, from, to).size(),
                (int) milestones,
                (int) answerRepository.findByAuthorUserIdOrderByAnswerDateDesc(userId).stream()
                        .filter(a -> a.getAnswerDate().getYear() == year).count());
    }

    private static List<LocalDate> checkInDays(List<RelationshipCheckIn> checkIns) {
        return checkIns.stream().map(RelationshipCheckIn::getCheckInDate).distinct().sorted().toList();
    }

    private static LocalDate endOf(Relationship r, LocalDate today) {
        return r.getRelationshipEndDate() != null ? r.getRelationshipEndDate() : today;
    }

    /**
     * Check-ins are dated by the server clock, which can be a day ahead of the
     * person; a check-in already stored for "tomorrow" is today's for them.
     */
    private LocalDate todayOf(UUID userId, List<LocalDate> days) {
        LocalDate server = LocalDate.now();
        if (days.contains(server)) {
            return server;
        }
        return userRepository.findById(userId).map(u -> {
            try {
                return u.getTimezone() == null ? server : LocalDate.now(ZoneId.of(u.getTimezone()));
            } catch (DateTimeException e) {
                return server;
            }
        }).orElse(server);
    }
}
