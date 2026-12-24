package com.couplestracker.repository;

import com.couplestracker.domain.model.DailyAnswer;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface DailyAnswerRepository extends JpaRepository<DailyAnswer, UUID> {

    Optional<DailyAnswer> findByPartnerIdAndAuthorUserIdAndAnswerDate(
            UUID partnerId, UUID authorUserId, LocalDate answerDate);

    List<DailyAnswer> findTop60ByPartnerIdAndAuthorUserIdOrderByAnswerDateDesc(UUID partnerId, UUID authorUserId);

    List<DailyAnswer> findByPartnerIdAndAuthorUserIdAndAnswerDateIn(
            UUID partnerId, UUID authorUserId, Collection<LocalDate> dates);

    List<DailyAnswer> findByAuthorUserIdOrderByAnswerDateDesc(UUID authorUserId);
}
