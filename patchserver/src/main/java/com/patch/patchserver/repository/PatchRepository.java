package com.patch.patchserver.repository;

import com.patch.patchserver.model.PatchInfo;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PatchRepository
        extends JpaRepository<PatchInfo, String> {
}