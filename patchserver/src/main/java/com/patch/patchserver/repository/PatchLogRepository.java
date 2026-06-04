package com.patch.patchserver.repository;

import com.patch.patchserver.model.PatchLog;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PatchLogRepository
        extends JpaRepository<PatchLog, Long> {
}