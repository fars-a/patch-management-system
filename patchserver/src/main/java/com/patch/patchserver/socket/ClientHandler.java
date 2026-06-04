package com.patch.patchserver.socket;
import com.patch.patchserver.model.ClientInfo;
import com.patch.patchserver.service.SocketServerService;
import java.io.*;
import java.net.Socket;
import com.patch.patchserver.websocket.WebSocketService;
import com.patch.patchserver.model.PatchLog;
import java.time.*;
import java.util.*;
import org.springframework.context.ApplicationContext;
import com.patch.patchserver.repository.ClientRepository;
import com.patch.patchserver.repository.PatchLogRepository;
import com.patch.patchserver.repository.PatchRepository;
import com.patch.patchserver.model.PatchInfo;

public class ClientHandler extends Thread{
        static ClientRepository clientRepository;
        static WebSocketService webSocketService;
        static PatchLogRepository patchLogRepository;
static PatchRepository patchRepository;
        Socket socket;
        String clientName = "";

        public ClientHandler(Socket socket){
                this.socket = socket;
        }
        public static void setClientRepository(
    ClientRepository repository
){
    clientRepository = repository;
}

public static void setPatchLogRepository(
        PatchLogRepository repository
){
    patchLogRepository = repository;
}

public static void setPatchRepository(
        PatchRepository repository
){
    patchRepository = repository;
}
        public static void setWebSocketService(WebSocketService service){
                webSocketService = service;
        }

        public void run(){
                try{
                        DataInputStream input = new DataInputStream(socket.getInputStream());
                        DataOutputStream output = new DataOutputStream(socket.getOutputStream());
                        while(true){
                                String message = input.readUTF();
                                System.out.println("Received: " + message);
                                if(message.startsWith("STATUS|")){

    String status =
        message.split("\\|")[1];

    if(SocketServerService.clientMap.containsKey(clientName)){

        ClientInfo c =
            SocketServerService
            .clientMap
            .get(clientName);

        c.deploymentStatus =
            status;
            c.setLastSeen(LocalDateTime.now());

clientRepository.save(c);

        System.out.println(
            clientName
            + " -> "
            + status
        );
    }

    displayClients();

    webSocketService.sendClientUpdates(
        SocketServerService.clientMap.values()
    );

    continue;
}
                                if(message.startsWith("SUCCESS|")){
                                        String[] successParts = message.split("\\|");
                                        String cname = successParts[1];
                                        String updatedVersion = successParts[2];
                                        System.out.println(cname + " updated to " + updatedVersion);
                                        if(SocketServerService.clientMap.containsKey(cname)){
                                                ClientInfo c =SocketServerService.clientMap.get(cname);
                                                c.version = updatedVersion;
                                                c.status = "UPDATED";
                                                c.deploymentStatus = "Success";
                                                PatchInfo patch =
    patchRepository
    .findById(updatedVersion)
    .orElse(null);

if(patch != null){

    PatchLog log =
        new PatchLog(
            c,
            patch,
            "SUCCESS"
        );

    patchLogRepository.save(log);
}
clientRepository.save(c);
                                                
                                        }
                                        displayClients();
                                        webSocketService.sendClientUpdates(SocketServerService.clientMap.values());
                                        continue;
                                }
                                String[] parts = message.split("\\|");
                                if(parts.length != 4){
                                        System.out.println("Invalid Format");
                                        continue;
                                }
                                String name = parts[0];
                                String type = parts[1];
                                String version = parts[2];
                                String apiKey = parts[3];


if (!apiKey.equals("PATCH_SECRET_2026")) {
    System.out.println("Unauthorized client rejected: " + name);
    socket.close();
    return;
}

// NEW — block check
if (SocketServerService.blockedClients.contains(name)) {
    System.out.println("Blocked client attempted connection: " + name);
    try {
        output.writeUTF("DISCONNECT|You are blocked from this server");
        output.flush();
    } catch (Exception e) {}
    socket.close();
    return;
}
                                clientName = name;
                                if(SocketServerService.clientMap.containsKey(name)){
                                        ClientInfo existing = SocketServerService.clientMap.get(name);
                                        existing.version = version;
                                        existing.status = "CONNECTED";
                                        existing.socket = socket;
                                        existing.output = output;
                                        existing.deploymentStatus = "Idle";
                                        existing.setLastSeen(LocalDateTime.now());
                                        clientRepository.save(existing);
                                } 
                                else{

    ClientInfo client =
        new ClientInfo(
            name,
            type,
            version,
            socket,
            output,
            "CONNECTED"
    );

    client.deploymentStatus =
        "Idle";

    SocketServerService.clientMap.put(
        name,
        client
    );
    clientRepository.save(client);
}
                                displayClients();
                                webSocketService.sendClientUpdates(SocketServerService.clientMap.values());
                        }
                }
                catch(Exception e){
                        if(SocketServerService.clientMap.containsKey(clientName)){

    ClientInfo c =
        SocketServerService
        .clientMap
        .get(clientName);

    c.deploymentStatus =
        "Offline";
        c.status = "DISCONNECTED";
clientRepository.save(c);
}
                        System.out.println(clientName + " disconnected");
                        SocketServerService.clientMap.remove(clientName);
                        displayClients();
                        webSocketService.sendClientUpdates(SocketServerService.clientMap.values());
                }
        }

        public void displayClients(){
                System.out.println("\n--- CLIENTS ---");
                for(ClientInfo c : SocketServerService.clientMap.values()){
                        System.out.println(c.name + " | " + c.type + " | " + c.version + " | " + c.status  + " | " + c.deploymentStatus);
                }
                System.out.println("-------------------\n");
        }
}