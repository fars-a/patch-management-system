package com.patch.patchserver.model;

import jakarta.persistence.*;

import java.time.LocalDateTime;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Table(name = "patch_logs")
public class PatchLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
@JoinColumn(name = "client_id")
@JsonIgnoreProperties({
    "socket",
    "output"
})
private ClientInfo client;


    @ManyToOne
    @JoinColumn(name = "patch_version")
    private PatchInfo patch;

    @Column(name = "deployment_status")
    private String deploymentStatus;

    @Column(name = "deployment_time")
    private LocalDateTime deploymentTime;

    public PatchLog() {
    }

    public PatchLog(
            ClientInfo client,
            PatchInfo patch,
            String deploymentStatus
    ) {
        this.client = client;
        this.patch = patch;
        this.deploymentStatus = deploymentStatus;
        this.deploymentTime = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public ClientInfo getClient() {
        return client;
    }

    public PatchInfo getPatch() {
        return patch;
    }

    public String getDeploymentStatus() {
        return deploymentStatus;
    }

    public LocalDateTime getDeploymentTime() {
        return deploymentTime;
    }
}