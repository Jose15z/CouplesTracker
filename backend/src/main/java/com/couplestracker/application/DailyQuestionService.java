package com.couplestracker.application;

import com.couplestracker.api.dto.DailyQuestionDtos.DailyQuestionResponse;
import com.couplestracker.domain.model.DailyAnswer;
import com.couplestracker.domain.model.Partner;
import com.couplestracker.domain.service.DomainRuleException;
import com.couplestracker.repository.DailyAnswerRepository;
import com.couplestracker.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.DateTimeException;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;

/**
 * One question a day per relationship. Both people get the same one, and
 * neither can read the other's answer before writing their own.
 */
@Service
public class DailyQuestionService {

    /** Must match the number of entries under "question.items" in the client. */
    static final int QUESTION_COUNT = 60;

    private final DailyAnswerRepository answerRepository;
    private final UserRepository userRepository;
    private final PartnerAccessService partnerAccessService;

    public DailyQuestionService(DailyAnswerRepository answerRepository,
                                UserRepository userRepository,
                                PartnerAccessService partnerAccessService) {
        this.answerRepository = answerRepository;
        this.userRepository = userRepository;
        this.partnerAccessService = partnerAccessService;
    }

    @Transactional(readOnly = true)
    public DailyQuestionResponse today(UUID userId, UUID partnerId) {
        Partner partner = partnerAccessService.requireParticipant(partnerId, userId);
        LocalDate date = coupleToday(partner);
        DailyAnswer mine = answerRepository
                .findByPartnerIdAndAuthorUserIdAndAnswerDate(partnerId, userId, date).orElse(null);
        return toResponse(partner, userId, date, mine, counterpartAnswer(partner, userId, date));
    }

    @Transactional
    public DailyQuestionResponse answer(UUID userId, UUID partnerId, String text) {
        Partner partner = partnerAccessService.requireParticipant(partnerId, userId);
        LocalDate date = coupleToday(partner);
        DailyAnswer theirs = counterpartAnswer(partner, userId, date);
        DailyAnswer mine = answerRepository
                .findByPartnerIdAndAuthorUserIdAndAnswerDate(partnerId, userId, date).orElse(null);
        // Once both are revealed, rewriting yours after reading theirs would be cheating.
        if (mine != null && theirs != null) {
            throw new DomainRuleException("question.revealed", "Both answers are already revealed");
        }
        if (mine == null) {
            mine = new DailyAnswer();
            mine.setPartnerId(partnerId);
            mine.setAuthorUserId(userId);
            mine.setAnswerDate(date);
            mine.setQuestionIndex(questionIndex(partnerId, date));
        }
        mine.setBody(text.trim());
        return toResponse(partner, userId, date, answerRepository.save(mine), theirs);
    }

    /** Days the caller answered, newest first, with the other answer when there is one. */
    @Transactional(readOnly = true)
    public List<DailyQuestionResponse> history(UUID userId, UUID partnerId) {
        Partner partner = partnerAccessService.requireParticipant(partnerId, userId);
        List<DailyAnswer> mine = answerRepository
                .findTop60ByPartnerIdAndAuthorUserIdOrderByAnswerDateDesc(partnerId, userId);
        UUID counterpart = CheckInService.counterpartOf(partner, userId);
        Map<LocalDate, DailyAnswer> theirs = counterpart == null || mine.isEmpty()
                ? Map.of()
                : answerRepository.findByPartnerIdAndAuthorUserIdAndAnswerDateIn(partnerId, counterpart,
                                mine.stream().map(DailyAnswer::getAnswerDate).toList()).stream()
                        .collect(Collectors.toMap(DailyAnswer::getAnswerDate, Function.identity()));
        return mine.stream()
                .map(a -> toResponse(partner, userId, a.getAnswerDate(), a, theirs.get(a.getAnswerDate())))
                .toList();
    }

    /** Same question for both people; different relationships start at different points. */
    static int questionIndex(UUID partnerId, LocalDate date) {
        return (int) Math.floorMod(date.toEpochDay() + partnerId.hashCode(), (long) QUESTION_COUNT);
    }

    /** The day turns at the owner's midnight, so both sides always share a date. */
    private LocalDate coupleToday(Partner partner) {
        return userRepository.findById(partner.getOwnerUserId())
                .map(owner -> LocalDate.now(zoneOf(owner.getTimezone())))
                .orElseGet(LocalDate::now);
    }

    private static ZoneId zoneOf(String timezone) {
        try {
            return timezone == null ? ZoneId.systemDefault() : ZoneId.of(timezone);
        } catch (DateTimeException e) {
            return ZoneId.systemDefault();
        }
    }

    private DailyAnswer counterpartAnswer(Partner partner, UUID userId, LocalDate date) {
        UUID counterpart = CheckInService.counterpartOf(partner, userId);
        return counterpart == null ? null : answerRepository
                .findByPartnerIdAndAuthorUserIdAndAnswerDate(partner.getId(), counterpart, date).orElse(null);
    }

    private static DailyQuestionResponse toResponse(Partner partner, UUID userId, LocalDate date,
                                                    DailyAnswer mine, DailyAnswer theirs) {
        return new DailyQuestionResponse(
                date,
                mine != null ? mine.getQuestionIndex() : questionIndex(partner.getId(), date),
                CheckInService.counterpartOf(partner, userId) != null,
                mine == null ? null : mine.getBody(),
                theirs != null,
                mine == null || theirs == null ? null : theirs.getBody());
    }
}
