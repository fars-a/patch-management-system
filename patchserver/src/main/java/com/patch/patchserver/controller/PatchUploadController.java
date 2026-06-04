package com.patch.patchserver.controller;

import com.patch.patchserver.model.PatchInfo;
import com.patch.patchserver.service.PatchRepositoryService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;

import java.nio.file.Path;
import java.nio.file.Paths;
import java.io.FileOutputStream;
import java.io.File;
import java.time.LocalDateTime;
import org.springframework.beans.factory.annotation.Value;
@RestController
@CrossOrigin("*")
public class PatchUploadController {
@Value("${patch.files.dir}")
    private String patchFilesDir;
    @Autowired
    private PatchRepositoryService patchService;

@PostMapping("/uploadPatch")
public String uploadPatch(

    @RequestParam("file")
    MultipartFile file,

    @RequestParam("version")
    String version,

    @RequestParam("notes")
    String notes
){

    try{

       File dir = new File(patchFilesDir);

        if(!dir.exists()){

            dir.mkdirs();
        }

        String fileName =
            file.getOriginalFilename();

        File destination =
            new File(
                dir,
                fileName
            );

        FileOutputStream fos =
            new FileOutputStream(destination);

        fos.write(file.getBytes());

        fos.close();

        PatchInfo patch =
            new PatchInfo(
                version,
                fileName,
                notes,
                LocalDateTime.now().toString()
            );

        patchService.addPatch(patch);

        return "Patch Uploaded Successfully";
    }

    catch(Exception e){

        e.printStackTrace();

        return "Upload Failed";
    }
}

    @GetMapping("/patchRepository")
    public Object getRepository(){

        return patchService.getAllPatches();
    }
}