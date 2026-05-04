// ========== GLOBAL VARIABLES ==========
let stompClient = null;
let username = null;
let isConnected = false;

// ========== WAIT FOR DOM TO LOAD ==========
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM loaded, initializing chat...');

    // Get DOM elements
    const usernamePage = document.querySelector('#username-page');
    const chatPage = document.querySelector('#chat-page');
    const connectingElement = document.querySelector('#connecting-indicator');
    const messageInput = document.querySelector('#message');
    const messageArea = document.querySelector('#messageArea');
    const currentUserBadge = document.querySelector('#current-user');
    const usernameForm = document.querySelector('#usernameForm');
    const messageForm = document.querySelector('#messageForm');

    // Store in window scope for access by functions
    window.usernamePage = usernamePage;
    window.chatPage = chatPage;
    window.connectingElement = connectingElement;
    window.messageInput = messageInput;
    window.messageArea = messageArea;
    window.currentUserBadge = currentUserBadge;

    // Attach event listeners
    usernameForm.addEventListener('submit', connect);
    messageForm.addEventListener('submit', sendMessage);

    // Trap Enter key in message input
    messageInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage(e);
        }
    });
});

/**
 * Connect to WebSocket server
 */
function connect(event) {
    event.preventDefault();

    username = document.querySelector('#name').value.trim();

    if (!username) {
        alert('Please enter a username');
        return;
    }

    console.log('Connecting user:', username);

    window.usernamePage.classList.add('hidden');
    window.chatPage.classList.remove('hidden');
    window.currentUserBadge.textContent = username;
    window.connectingElement.classList.remove('hidden');

    // Create WebSocket connection
    console.log('Creating WebSocket connection to /ws-chat');
    var socket = new SockJS('/ws-chat');
    stompClient = Stomp.over(socket);

    // Disable debug output
    stompClient.debug = null;

    // Connect
    stompClient.connect({}, onConnected, onError);
}

/**
 * Called when WebSocket connection is established
 */
function onConnected() {
    console.log('WebSocket connected successfully');
    isConnected = true;
    window.connectingElement.classList.add('hidden');

    // Subscribe to public topic to receive all messages
    stompClient.subscribe('/topic/public', onMessageReceived);
    console.log('Subscribed to /topic/public');

    // Send JOIN message to notify other users
    console.log('Sending JOIN message');
    stompClient.send(
        "/app/addUser",
        {},
        JSON.stringify({
            sender: username,
            type: 'JOIN',
            content: username + ' joined the chat'
        })
    );
}

/**
 * Handle WebSocket connection errors
 */
function onError(error) {
    console.error('WebSocket connection error:', error);
    window.connectingElement.textContent = '❌ Connection failed. Please refresh and try again.';
    window.connectingElement.classList.remove('hidden');
    window.connectingElement.style.color = '#d32f2f';
    isConnected = false;
}

/**
 * Send a chat message to the server
 */
function sendMessage(event) {
    event.preventDefault();

    if (!isConnected) {
        alert('Not connected to chat server');
        return;
    }

    var messageContent = window.messageInput.value.trim();

    if (messageContent && stompClient) {
        console.log('Sending message:', messageContent);

        var chatMessage = {
            sender: username,
            content: messageContent,
            type: 'CHAT'
        };

        stompClient.send(
            "/app/sendMessage",
            {},
            JSON.stringify(chatMessage)
        );

        window.messageInput.value = '';
        window.messageInput.focus();
    }
}

/**
 * Handle incoming messages from the server
 */
function onMessageReceived(message) {
    console.log('Message received:', message);

    try {
        var messageContent = JSON.parse(message.body);
        var messageElement = document.createElement('li');

        if (messageContent.type === 'JOIN') {
            messageElement.classList.add('event-message');
            messageElement.classList.add('join-message');
            var eventText = document.createElement('span');
            eventText.textContent = '👤 ' + messageContent.sender + ' joined the chat';
            messageElement.appendChild(eventText);
        } else if (messageContent.type === 'LEAVE') {
            messageElement.classList.add('event-message');
            messageElement.classList.add('leave-message');
            var eventText = document.createElement('span');
            eventText.textContent = '👤 ' + messageContent.sender + ' left the chat';
            messageElement.appendChild(eventText);
        } else {
            messageElement.classList.add('chat-message');

            // Check if this is the current user's message
            if (messageContent.sender === username) {
                messageElement.classList.add('own-message');
            }

            // Create container for message content
            var messageContainer = document.createElement('div');
            messageContainer.classList.add('message-container');

            // Create avatar
            var avatarElement = document.createElement('div');
            avatarElement.classList.add('avatar');
            var firstLetter = messageContent.sender[0].toUpperCase();
            avatarElement.textContent = firstLetter;
            avatarElement.style['background-color'] = getAvatarColor(messageContent.sender);
            messageContainer.appendChild(avatarElement);

            // Create message bubble
            var bubbleElement = document.createElement('div');
            bubbleElement.classList.add('message-bubble');

            // Create username
            var usernameElement = document.createElement('div');
            usernameElement.classList.add('username');
            usernameElement.textContent = messageContent.sender;
            bubbleElement.appendChild(usernameElement);

            // Create message content
            var contentElement = document.createElement('p');
            contentElement.classList.add('message-content');
            contentElement.textContent = messageContent.content;
            bubbleElement.appendChild(contentElement);

            // Create timestamp
            var timeElement = document.createElement('div');
            timeElement.classList.add('timestamp');
            timeElement.textContent = getCurrentTime();
            bubbleElement.appendChild(timeElement);

            messageContainer.appendChild(bubbleElement);
            messageElement.appendChild(messageContainer);
        }

        // Append to message area and scroll to bottom
        window.messageArea.appendChild(messageElement);
        window.messageArea.scrollTop = window.messageArea.scrollHeight;
    } catch (e) {
        console.error('Error processing message:', e);
    }
}

/**
 * Generate a consistent color for a user based on their username
 */
function getAvatarColor(messageSender) {
    var hash = 0;
    if (messageSender === null) return '#667eea';

    for (var i = 0; i < messageSender.length; i++) {
        var character = messageSender.charCodeAt(i);
        hash = ((hash << 5) - hash) + character;
        hash = hash & hash;
    }

    var colors = [
        '#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A',
        '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E2',
        '#F8B88B', '#52C9CC', '#7FB3D5', '#CD6B71',
        '#F7B731', '#5F27CD', '#00D2D3', '#FF9FF3'
    ];

    var index = Math.abs(hash % colors.length);
    return colors[index];
}

/**
 * Get current time in HH:MM format
 */
function getCurrentTime() {
    var now = new Date();
    var hours = String(now.getHours()).padStart(2, '0');
    var minutes = String(now.getMinutes()).padStart(2, '0');
    return hours + ':' + minutes;
}
