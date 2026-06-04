package com.patch.patchserver.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import com.patch.patchserver.model.ClientInfo;
import com.patch.patchserver.model.PatchLog;
import com.patch.patchserver.service.SocketServerService;
import com.patch.patchserver.service.PatchRepositoryService;
import com.patch.patchserver.websocket.WebSocketService;
import com.patch.patchserver.repository.ClientRepository;
import com.patch.patchserver.repository.PatchLogRepository;
import org.springframework.web.bind.annotation.*;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;

import java.io.File;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@CrossOrigin("*")
public class PatchController{
    // @Value reads from application.properties (declared as a field, NOT inside a method)
    @Value("${patch.files.dir}")
    private String patchFilesDir;

    @Autowired
    private ClientRepository clientRepository;

    @Autowired
    private PatchLogRepository patchLogRepository;

    @Autowired
    private SocketServerService socketServerService;

    @Autowired
    private WebSocketService webSocketService;

    @Autowired
    private PatchRepositoryService patchRepositoryService;

    @GetMapping("/")
    public String home(){
        return "Patch Management Backend Running";
    }

    @GetMapping("/clients")
    public List<ClientInfo> getClients(){
        return clientRepository.findAll();
    }

    // Reads from DB (always correct regardless of where app runs from)
    @GetMapping("/patches")
    public List<String> getPatches() {
        return patchRepositoryService.getAllPatches()
            .stream()
            .map(patch -> patch.getFileName())
            .collect(Collectors.toList());
    }

    @GetMapping("/update/all/{version}")
    public String updateAll(@PathVariable String version) {
        String fileName = resolveFileName(version);
        if (fileName == null) return "Patch file not found for version: " + version;
        socketServerService.sendPatchByType("ALL", fileName, version);
        return "Deploy instruction sent to all clients";
    }

    @GetMapping("/update/pc/{version}")
    public String updatePC(@PathVariable String version) {
        String fileName = resolveFileName(version);
        if (fileName == null) return "Patch file not found for version: " + version;
        socketServerService.sendPatchByType("PC", fileName, version);
        return "Deploy instruction sent to PCs";
    }

    // Uses patchFilesDir field (not System.getProperty)
    private String resolveFileName(String version) {
        File folder = new File(patchFilesDir);
        File[] files = folder.listFiles();
        if (files != null) {
            for (File file : files) {
                if (file.getName().contains(version)) {
                    return file.getName();
                }
            }
        }
        return null;
    }

    @GetMapping("/downloadPatch/{fileName}")
    public ResponseEntity<Resource> downloadPatch(@PathVariable String fileName) {
        try {
            Path path = Paths.get(patchFilesDir).resolve(fileName);
            Resource resource = new UrlResource(path.toUri());
            if (!resource.exists()) {
                return ResponseEntity.notFound().build();
            }
            return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION,
                    "attachment; filename=\"" + resource.getFilename() + "\"")
                .body(resource);
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/deletePatch/{fileName}")
    public String deletePatch(@PathVariable String fileName) {
        try {
            File file = new File(patchFilesDir + "/" + fileName);
            if (file.exists()) {
                file.delete();
                return "Patch Deleted";
            }
            return "File Not Found";
        } catch (Exception e) {
            e.printStackTrace();
            return "Delete Failed";
        }
    }

    @GetMapping("/logs")
    public List<PatchLog> getLogs() {
        return patchLogRepository.findAll();
    }

    @DeleteMapping("/clients/{name}")
    public String removeClient(@PathVariable String name) {
        ClientInfo live = SocketServerService.clientMap.get(name);
        if (live != null) {
            try {
                live.output.writeUTF("DISCONNECT|You have been removed by admin");
                live.output.flush();
                live.socket.close();
            } catch (Exception e) {
                System.out.println("Could not send disconnect message: " + e.getMessage());
            }
            SocketServerService.clientMap.remove(name);
        }
        clientRepository.findByName(name).ifPresent(clientRepository::delete);
        webSocketService.sendClientUpdates(SocketServerService.clientMap.values());
        System.out.println("Client removed by admin: " + name);
        return "Client removed: " + name;
    }

    @PostMapping("/clients/{name}/disconnect")
    public String disconnectClient(@PathVariable String name) {
        ClientInfo live = SocketServerService.clientMap.get(name);
        if (live == null) return "Client not connected";
        try {
            live.output.writeUTF("DISCONNECT|Disconnected by admin");
            live.output.flush();
            live.socket.close();
            SocketServerService.clientMap.remove(name);
            clientRepository.findByName(name).ifPresent(c -> {
                c.status = "DISCONNECTED";
                c.deploymentStatus = "Offline";
                c.setLastSeen(LocalDateTime.now());
                clientRepository.save(c);
            });
            webSocketService.sendClientUpdates(SocketServerService.clientMap.values());
            return "Client disconnected: " + name;
        } catch (Exception e) {
            return "Failed to disconnect: " + e.getMessage();
        }
    }

    @PostMapping("/clients/{name}/block")
    public String blockClient(@PathVariable String name) {
        SocketServerService.blockedClients.add(name);
        ClientInfo live = SocketServerService.clientMap.get(name);
        if (live != null) {
            try {
                live.output.writeUTF("DISCONNECT|You have been blocked by admin");
                live.output.flush();
                live.socket.close();
                SocketServerService.clientMap.remove(name);
            } catch (Exception e) {
                System.out.println("Socket close error: " + e.getMessage());
            }
        }
        webSocketService.sendClientUpdates(SocketServerService.clientMap.values());
        return "Client blocked: " + name;
    }

    @PostMapping("/clients/{name}/unblock")
    public String unblockClient(@PathVariable String name) {
        SocketServerService.blockedClients.remove(name);
        return "Client unblocked: " + name;
    }
}