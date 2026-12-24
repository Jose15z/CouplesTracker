package com.couplestracker.api.dto;

import com.couplestracker.domain.model.DailyAnswer;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.util.UUID;

public final class DailyQuestionDtos {

    private DailyQuestionDtos() {
    }

    public record AnswerRequest(@NotBlank @Size(max = 500) String answer) {
    }

    /**
     * partnerAnswer stays null until the viewer has answered too, so the API
     * itself never leaks it early; partnerAnswered only says that one exists.
     */
    public record DailyQuestionResponse(
            LocalDate date,
            int questionIndex,
            boolean linked,
            String myAnswer,
            boolean partnerAnswered,
            String partnerAnswer) {
    }

    /** Used by the data export. */
    public record AnswerExport(UUID partnerId, LocalDate date, int questionIndex, String answer) {

        public static AnswerExport from(DailyAnswer a) {
            return new AnswerExport(a.getPartnerId(), a.getAnswerDate(), a.getQuestionIndex(), a.getBody());
        }
    }
}
