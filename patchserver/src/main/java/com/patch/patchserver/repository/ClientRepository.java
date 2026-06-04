package com.patch.patchserver.repository;

import com.patch.patchserver.model.ClientInfo;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ClientRepository
        extends JpaRepository<ClientInfo, Integer> {

    Optional<ClientInfo> findByName(String name);
}