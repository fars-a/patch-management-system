package com.patch.patchserver.service;

import com.patch.patchserver.model.PatchInfo;
import com.patch.patchserver.repository.PatchRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class PatchRepositoryService {

    @Autowired
    private PatchRepository patchRepository;

    public void addPatch(PatchInfo patch) {
        patchRepository.save(patch);
    }

    public List<PatchInfo> getAllPatches() {
        return patchRepository.findAll();
    }
}