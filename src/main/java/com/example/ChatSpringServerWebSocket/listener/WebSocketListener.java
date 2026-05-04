package com.example.ChatSpringServerWebSocket.listener;

import com.example.ChatSpringServerWebSocket.entity.ChatMessage;
import com.example.ChatSpringServerWebSocket.entity.MessageType;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.event.EventListener;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.messaging.SessionConnectedEvent;
import org.springframework.web.socket.messaging.SessionDisconnectEvent;

@Component
@RequiredArgsConstructor
@Slf4j
public class WebSocketListener {
    // This class is a Spring component that listens for WebSocket events. It uses SimpMessagingTemplate to send messages to clients.
    private final SimpMessagingTemplate messagingTemplate;
    // The SimpMessagingTemplate is a Spring abstraction that allows you to send messages to specific destinations (topics) that clients can subscribe to.
    // In this case, it will be used to broadcast messages to all clients subscribed to the "/topic/public" topic.

    /**
     * This method listens for SessionConnectedEvent, which is triggered when a new WebSocket connection is established. It logs a message indicating that a new connection has been received.
     * You can expand this method to perform additional actions, such as sending a welcome message to the newly connected client or updating the list of active users.
     * Note that this listener only handles the connection event. You may also want to implement listeners for disconnection events (SessionDisconnectEvent) to handle cleanup when clients disconnect.
     */
    @EventListener
    public void handleWebSocketConnectListener(SessionConnectedEvent event) {
        log.info("Received a new web socket connection");
    }

    /**
     * This method listens for SessionDisconnectEvent, which is triggered when a WebSocket connection is closed. It retrieves the username from the session attributes and logs a message indicating that the user has disconnected.
     * If the username is available, it creates a ChatMessage of type LEAVE and sends it to the "/topic/public" topic, which will notify all subscribed clients that the user has left the chat.
     * This allows clients to update their user lists or display a message indicating that the user has left.
     */
    @EventListener
    public void handleWebSocketDisconnectListener(SessionDisconnectEvent event) {
        StompHeaderAccessor headerAccessor = StompHeaderAccessor.wrap(event.getMessage());
        // The StompHeaderAccessor is a utility class that allows you to access the headers of a STOMP message.
        // In this case, it is used to retrieve the session attributes, which may contain the username of the disconnected user.
        String username = (String) headerAccessor.getSessionAttributes().get("username");

        if (username != null) {
            log.info("user disconnected: {}", username);

            var chatMessage = ChatMessage.builder()
                    .type(MessageType.LEAVE)
                    .sender(username)
                    .build();

            messagingTemplate.convertAndSend("/topic/public", chatMessage);
        }
    }
}
