package com.couplestracker.api;

import com.couplestracker.api.dto.DailyQuestionDtos.AnswerRequest;
import com.couplestracker.api.dto.DailyQuestionDtos.DailyQuestionResponse;
import com.couplestracker.application.DailyQuestionService;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/partners/{partnerId}/daily-question")
public class DailyQuestionController {

    private final DailyQuestionService service;

    public DailyQuestionController(DailyQuestionService service) {
        this.service = service;
    }

    @GetMapping
    public DailyQuestionResponse today(Authentication authentication, @PathVariable UUID partnerId) {
        return service.today(CurrentUser.id(authentication), partnerId);
    }

    @PostMapping
    public DailyQuestionResponse answer(Authentication authentication, @PathVariable UUID partnerId,
                                        @Valid @RequestBody AnswerRequest request) {
        return service.answer(CurrentUser.id(authentication), partnerId, request.answer());
    }

    @GetMapping("/history")
    public List<DailyQuestionResponse> history(Authentication authentication, @PathVariable UUID partnerId) {
        return service.history(CurrentUser.id(authentication), partnerId);
    }
}
