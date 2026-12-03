package com.couplestracker.repository;

import com.couplestracker.domain.model.ReminderSend;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ReminderSendRepository extends JpaRepository<ReminderSend, ReminderSend.Key> {
}
