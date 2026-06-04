package com.patch.patchserver.websocket;

import com.patch.patchserver.model.ClientInfo;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import java.util.Collection;

@Service
public class WebSocketService {

    private final SimpMessagingTemplate messagingTemplate;

    public WebSocketService(SimpMessagingTemplate messagingTemplate) {
        this.messagingTemplate = messagingTemplate;
    }

    public void sendClientUpdates(Collection<ClientInfo> clients) {
        messagingTemplate.convertAndSend("/topic/clients", clients);
    }
}