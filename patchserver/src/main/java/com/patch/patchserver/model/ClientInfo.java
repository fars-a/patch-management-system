package com.patch.patchserver.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

import java.io.DataOutputStream;
import java.net.Socket;
import java.time.LocalDateTime;

@Entity
@Table(name = "clients")
public class ClientInfo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "client_id")
    private Integer clientId;

    @Column(name = "client_name", unique = true)
    public String name;

    @Column(name = "os_type")
    public String type;

    @Column(name = "version")
    public String version;

    @Column(name = "status")
    public String status;

    @Column(name = "deployment_status")
    public String deploymentStatus;

    @Column(name = "last_seen")
    private LocalDateTime lastSeen;

    @Transient
    @JsonIgnore
    public Socket socket;

    @Transient
    @JsonIgnore
    public DataOutputStream output;

    public ClientInfo() {
    }

    public ClientInfo(
            String name,
            String type,
            String version,
            Socket socket,
            DataOutputStream output,
            String status
    ) {
        this.name = name;
        this.type = type;
        this.version = version;
        this.socket = socket;
        this.output = output;
        this.status = status;
        this.deploymentStatus = "Idle";
        this.lastSeen = LocalDateTime.now();
    }

    public Integer getClientId() {
        return clientId;
    }

    public LocalDateTime getLastSeen() {
        return lastSeen;
    }

    public void setLastSeen(LocalDateTime lastSeen) {
        this.lastSeen = lastSeen;
    }
}