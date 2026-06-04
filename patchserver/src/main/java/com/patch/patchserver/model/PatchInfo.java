package com.patch.patchserver.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "patches")
public class PatchInfo {

    @Id
    @Column(name = "version")
    private String version;

    @Column(name = "file_name")
    private String fileName;

    @Column(name = "release_notes", columnDefinition = "TEXT")
    private String releaseNotes;

    @Column(name = "upload_date")
    private LocalDateTime uploadDate;

    public PatchInfo() {
    }

    public PatchInfo(
            String version,
            String fileName,
            String releaseNotes,
            String uploadDate
    ) {
        this.version = version;
        this.fileName = fileName;
        this.releaseNotes = releaseNotes;
        this.uploadDate = LocalDateTime.now();
    }

    public String getVersion() {
        return version;
    }

    public String getFileName() {
        return fileName;
    }

    public String getReleaseNotes() {
        return releaseNotes;
    }

    public LocalDateTime getUploadDate() {
        return uploadDate;
    }
}