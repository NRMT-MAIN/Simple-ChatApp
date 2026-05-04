package com.example.ChatSpringServerWebSocket.controller;

import com.example.ChatSpringServerWebSocket.entity.ChatMessage;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.messaging.simp.SimpMessageHeaderAccessor;
import org.springframework.stereotype.Controller;

@Controller
public class ChatController {
    /**
     * This method is responsible for handling incoming chat messages. It listens for messages sent to the "/sendMessage" destination, processes the message, and then broadcasts it to all subscribers of the "/topic/public" topic.
     * The @MessageMapping annotation indicates that this method should be invoked when a message is sent to the specified destination ("/sendMessage"). The @Payload annotation indicates that the method parameter should be bound to the payload of the message, which in this case is a ChatMessage object.
     * The @SendTo annotation specifies the destination to which the return value of the method should be sent. In this case, it indicates that the processed chat message should be sent to the "/topic/public" topic, allowing all subscribed clients to receive the message.
     * @param chatMessage
     * @return
     */
    @MessageMapping("/sendMessage")
    @SendTo("/topic/public")
    public ChatMessage sendMessage(@Payload ChatMessage chatMessage) {

        return chatMessage;

    }

    /**
     * This method is responsible for handling new user connections. It listens for messages sent to the "/addUser" destination, processes the message to add the username to the WebSocket session, and then broadcasts the message to all subscribers of the "/topic/public" topic.
     * The @MessageMapping annotation indicates that this method should be invoked when a message is sent to the specified destination ("/addUser"). The @Payload annotation indicates that the method parameter should be
     * bound to the payload of the message, which in this case is a ChatMessage object. The SimpMessageHeaderAccessor parameter allows access to the headers of the message, which can be used to manipulate session attributes.
     * The @SendTo annotation specifies the destination to which the return value of the method should be sent. In this case, it indicates that the processed chat message should be sent to the "/topic/public" topic, allowing all subscribed clients to receive the message.
     * In this method, the username from the chat message is added to the WebSocket session attributes using the headerAccessor. This allows the server to keep track of which user is associated with each WebSocket session, which can be useful for managing user connections and disconnections.
     * @param chatMessage
     * @param headerAccessor
     * @return
     */
    @MessageMapping("/addUser")
    @SendTo("/topic/public")
    public ChatMessage addUser(@Payload ChatMessage chatMessage, SimpMessageHeaderAccessor headerAccessor) {
        // Add username in web socket session
        headerAccessor.getSessionAttributes().put("username", chatMessage.getSender());
        return chatMessage;
    }
}