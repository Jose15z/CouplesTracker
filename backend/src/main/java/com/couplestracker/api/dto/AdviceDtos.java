package com.couplestracker.api.dto;

import com.couplestracker.domain.model.AdviceCategory;
import com.couplestracker.domain.model.AdviceSource;
import com.couplestracker.domain.service.AdviceCandidate;

import java.util.List;
import java.util.Map;

public final class AdviceDtos {

    private AdviceDtos() {
    }

    public record AdviceItem(AdviceCategory category,
                             String messageKey,
                             Map<String, Object> params,
                             AdviceSource source) {

        public static AdviceItem from(AdviceCandidate c) {
            return new AdviceItem(c.category(), c.messageKey(), c.params(), c.source());
        }
    }

    public record AdviceResponse(List<AdviceItem> items) {
    }
}
