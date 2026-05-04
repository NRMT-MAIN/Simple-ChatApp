package com.example.ChatSpringServerWebSocket.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;

@Configuration
@EnableWebSocketMessageBroker
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {
    @Override
    public void configureMessageBroker(MessageBrokerRegistry config) {
        // Enable a simple in-memory message broker to carry the messages back to the client on destinations prefixed with "/topic"
        config.enableSimpleBroker("/topic");
        // Designate the "/app" prefix for messages that are bound for @MessageMapping annotated methods
        config.setApplicationDestinationPrefixes("/app");
    }

    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        registry.addEndpoint("/ws-chat").setAllowedOriginPatterns("*").withSockJS();
        // This endpoint will be used by clients to connect to the WebSocket server.
        // The withSockJS() method enables fallback options for browsers that don’t support WebSockets.
        // Clients will connect to ws://localhost:8080/ws-chat (or wss:// for secure connections) to establish a WebSocket connection.
        // The setAllowedOriginPatterns("*") method allows cross-origin requests from any domain, which is useful during development. In production, you should specify allowed origins for security reasons.
    }


}
