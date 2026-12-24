package com.couplestracker.api;

import com.couplestracker.api.dto.ProgressDtos.ProgressResponse;
import com.couplestracker.api.dto.ProgressDtos.RecapResponse;
import com.couplestracker.application.ProgressService;
import com.couplestracker.domain.service.DomainRuleException;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/progress")
public class ProgressController {

    private final ProgressService progressService;

    public ProgressController(ProgressService progressService) {
        this.progressService = progressService;
    }

    @GetMapping("/me")
    public ProgressResponse me(Authentication authentication) {
        return progressService.me(CurrentUser.id(authentication));
    }

    @GetMapping("/recap")
    public RecapResponse recap(Authentication authentication, @RequestParam(required = false) Integer year) {
        int resolved = year == null ? LocalDate.now().getYear() : year;
        if (resolved < 1970 || resolved > LocalDate.now().getYear() + 1) {
            throw new DomainRuleException("recap.invalidYear", "Year out of range");
        }
        return progressService.recap(CurrentUser.id(authentication), resolved);
    }
}
