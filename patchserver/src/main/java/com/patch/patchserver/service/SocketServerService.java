package com.patch.patchserver.service;

import com.patch.patchserver.model.PatchInfo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import com.patch.patchserver.socket.ClientHandler;
import com.patch.patchserver.model.ClientInfo;
import jakarta.annotation.PostConstruct;
import org.springframework.stereotype.Service;
import com.patch.patchserver.websocket.WebSocketService;
import java.net.*;
import java.io.*;
import com.patch.patchserver.model.PatchLog;
import java.time.*;
import java.util.*;
import java.security.MessageDigest;
import com.patch.patchserver.repository.ClientRepository;
import com.patch.patchserver.repository.PatchLogRepository;
import com.patch.patchserver.repository.PatchRepository;

@Service
public class SocketServerService {

    @Autowired
    private ClientRepository clientRepository;

    @Autowired
    private PatchLogRepository patchLogRepository;

    @Autowired
    private PatchRepository patchRepository;

    @Autowired
    private WebSocketService webSocketService;

    // FIX: reads from application.properties
    @Value("${patch.files.dir}")
    private String patchFilesDir;

    public static Map<String, ClientInfo> clientMap = Collections.synchronizedMap(new HashMap<>());
    public static Set<String> blockedClients = Collections.synchronizedSet(new HashSet<>());

    private static final String SERVER_IP = "http://192.168.0.101:8080";

    public static String getFileChecksum(File file) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            FileInputStream fis = new FileInputStream(file);
            byte[] byteArray = new byte[1024];
            int bytesCount;
            while ((bytesCount = fis.read(byteArray)) != -1) {
                digest.update(byteArray, 0, bytesCount);
            }
            fis.close();
            byte[] bytes = digest.digest();
            StringBuilder sb = new StringBuilder();
            for (byte b : bytes) {
                sb.append(String.format("%02x", b));
            }
            return sb.toString();
        } catch (Exception e) {
            return "";
        }
    }

    public void sendPatchByType(String targetType, String fileName, String newVersion) {
        synchronized (clientMap) {
            for (ClientInfo client : clientMap.values()) {
                try {
                    if (targetType.equalsIgnoreCase("ALL") || client.type.equalsIgnoreCase(targetType)) {

                        // FIX: use patchFilesDir instead of System.getProperty
                        File patchFile = new File(patchFilesDir + "/" + fileName);
                        String fileHash = getFileChecksum(patchFile);
                        String downloadUrl = SERVER_IP + "/downloadPatch/" + fileName;
                        String instruction = "DOWNLOAD|" + fileName + "|" + downloadUrl + "|" + newVersion + "|" + fileHash;

                        client.deploymentStatus = "Pending";
                        client.output.writeUTF(instruction);
                        client.output.flush();

                        System.out.println("Deploy instruction sent to: " + client.name);
                        System.out.println("URL: " + downloadUrl);

                        PatchInfo patch = patchRepository.findById(newVersion).orElse(null);
                        if (patch != null) {
                            patchLogRepository.save(new PatchLog(client, patch, "INSTRUCTION SENT"));
                        }
                    }
                } catch (Exception e) {
                    client.status = "FAILED";
                    client.deploymentStatus = "Failed";
                    System.out.println("Failed to notify " + client.name + ": " + e.getMessage());
                }
            }
        }
    }

    @PostConstruct
    public void startServer() {
        new Thread(() -> {
            try {
                ServerSocket serverSocket = new ServerSocket(1234);
                System.out.println("Socket Server Started...");
                while (true) {
                    Socket socket = serverSocket.accept();
                    System.out.println("Client Connected: " + socket.getInetAddress());
                    ClientHandler.setWebSocketService(webSocketService);
                    ClientHandler.setClientRepository(clientRepository);
                    ClientHandler.setPatchLogRepository(patchLogRepository);
                    ClientHandler.setPatchRepository(patchRepository);
                    ClientHandler client = new ClientHandler(socket);
                    client.start();
                }
            } catch (Exception e) {
                e.printStackTrace();
            }
        }).start();
    }
}