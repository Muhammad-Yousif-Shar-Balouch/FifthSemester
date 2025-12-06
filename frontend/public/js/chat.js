// Real-time Chat System with Socket.io
const socket = io(window.API_CONFIG ? window.API_CONFIG.SOCKET_URL : 'http://localhost:3000');

let currentChatResourceId = null;
// Use window globals - auto-generate if not exists
if (!window.currentUserName) window.currentUserName = localStorage.getItem('userName') || 'Guest_' + Math.random().toString(36).substr(2, 5);
if (!window.currentUserEmail) window.currentUserEmail = localStorage.getItem('userEmail') || window.currentUserName + '@guest.com';
let typingTimeout = null;

// Wrapper function for opening chat from resource detail
window.openChatForResource = function(resourceId, resourceTitle) {
    openChat(resourceId, resourceTitle);
};

// Initialize chat system
function initializeChat() {
    // Auto-generate user info if not exists (NO MORE PROMPTS!)
    if (!window.currentUserName || !window.currentUserName.trim()) {
        window.currentUserName = 'Guest_' + Math.random().toString(36).substr(2, 5);
        localStorage.setItem('userName', window.currentUserName);
    }
    if (!window.currentUserEmail || !window.currentUserEmail.includes('@')) {
        window.currentUserEmail = window.currentUserName + '@guest.com';
        localStorage.setItem('userEmail', window.currentUserEmail);
    }

    // Listen for incoming messages
    socket.on('new-message', (message) => {
        displayMessage(message);
        playNotificationSound();
        updateChatBadge();
    });

    // Listen for typing indicators
    socket.on('user-typing', (userName) => {
        showTypingIndicator(userName);
    });

    socket.on('user-stopped-typing', () => {
        hideTypingIndicator();
    });

    // Listen for chat history
    socket.on('chat-history', (messages) => {
        const chatMessages = document.getElementById('chatMessages');
        chatMessages.innerHTML = '';
        messages.forEach(displayMessage);
        scrollToBottom();
    });

    // Load user's chat list
    loadChatList();
}

// NO MORE PROMPTS - User can chat immediately!
// If they want to set name, they can do it in settings

// Open chat modal for a resource
function openChat(resourceId, resourceTitle) {
    // Auto-ensure we have user info (no more blocking prompts!)
    if (!window.currentUserName || !window.currentUserName.trim()) {
        window.currentUserName = 'Guest_' + Math.random().toString(36).substr(2, 5);
        localStorage.setItem('userName', window.currentUserName);
    }
    if (!window.currentUserEmail || !window.currentUserEmail.includes('@')) {
        window.currentUserEmail = window.currentUserName + '@guest.com';
        localStorage.setItem('userEmail', window.currentUserEmail);
    }

    currentChatResourceId = resourceId;
    const modal = document.getElementById('chatModal');
    document.getElementById('chatTitle').textContent = `💬 Chat - ${resourceTitle}`;
    modal.style.display = 'flex';
    modal.classList.add('active');
    document.getElementById('chatMessages').innerHTML = '';

    // Show welcome message
    const welcomeMsg = document.createElement('div');
    welcomeMsg.className = 'system-message';
    welcomeMsg.innerHTML = `
        <i class="fas fa-info-circle"></i> 
        Chatting as <strong>${window.currentUserName}</strong>
        <button onclick="updateChatUserName()" style="margin-left: 10px; padding: 2px 10px; border-radius: 5px; border: 1px solid #667eea; background: transparent; color: #667eea; cursor: pointer;">
            Change Name
        </button>
    `;
    document.getElementById('chatMessages').appendChild(welcomeMsg);

    // Join chat room
    socket.emit('join-chat', {
        resourceId,
        userName: window.currentUserName,
        userEmail: window.currentUserEmail
    });

    // Set up message input
    const messageInput = document.getElementById('chatMessageInput');
    messageInput.focus();
    
    messageInput.onkeypress = (e) => {
        if (e.key === 'Enter') {
            sendChatMessage();
        } else {
            handleTyping();
        }
    };
}

// New function: Allow user to change name during chat
window.updateChatUserName = function() {
    const newName = prompt('Enter your name:', window.currentUserName);
    if (newName && newName.trim()) {
        window.currentUserName = newName.trim();
        localStorage.setItem('userName', window.currentUserName);
        showToast('✅ Name updated to: ' + window.currentUserName, 'success');
        
        // Refresh welcome message
        const systemMsg = document.querySelector('.system-message');
        if (systemMsg) {
            systemMsg.innerHTML = `
                <i class="fas fa-info-circle"></i> 
                Chatting as <strong>${window.currentUserName}</strong>
                <button onclick="updateChatUserName()" style="margin-left: 10px; padding: 2px 10px; border-radius: 5px; border: 1px solid #667eea; background: transparent; color: #667eea; cursor: pointer;">
                    Change Name
                </button>
            `;
        }
    }
};

// Send chat message
function sendChatMessage() {
    const input = document.getElementById('chatMessageInput');
    const content = input.value.trim();

    if (!content) return;

    socket.emit('send-message', {
        resourceId: currentChatResourceId,
        sender: window.currentUserName,
        senderEmail: window.currentUserEmail,
        content
    });

    input.value = '';
    socket.emit('stop-typing', { resourceId: currentChatResourceId });
}

// Display message in chat
function displayMessage(message) {
    const chatMessages = document.getElementById('chatMessages');
    const messageDiv = document.createElement('div');
    const isOwnMessage = message.senderEmail === currentUserEmail;
    
    messageDiv.className = `chat-message ${isOwnMessage ? 'own-message' : 'other-message'}`;
    messageDiv.innerHTML = `
        <div class="message-header">
            <span class="message-sender">${message.sender}</span>
            <span class="message-time">${formatTime(message.timestamp)}</span>
        </div>
        <div class="message-content">${escapeHtml(message.content)}</div>
    `;

    chatMessages.appendChild(messageDiv);
    scrollToBottom();
}

// Handle typing indicator
function handleTyping() {
    socket.emit('typing', {
        resourceId: currentChatResourceId,
        userName: currentUserName
    });

    clearTimeout(typingTimeout);
    typingTimeout = setTimeout(() => {
        socket.emit('stop-typing', { resourceId: currentChatResourceId });
    }, 2000);
}

// Show typing indicator
function showTypingIndicator(userName) {
    const indicator = document.getElementById('typingIndicator');
    indicator.textContent = `${userName} is typing...`;
    indicator.style.display = 'block';
}

// Hide typing indicator
function hideTypingIndicator() {
    const indicator = document.getElementById('typingIndicator');
    indicator.style.display = 'none';
}

// Scroll chat to bottom
function scrollToBottom() {
    const chatMessages = document.getElementById('chatMessages');
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Close chat modal
function closeChatModal() {
    document.getElementById('chatModal').classList.remove('active');
    currentChatResourceId = null;
}

// Toggle chat list sidebar
function toggleChatList() {
    const sidebar = document.getElementById('chatListSidebar');
    sidebar.classList.toggle('active');
    if (sidebar.classList.contains('active')) {
        loadChatList();
    }
}

// Load user's chat conversations
async function loadChatList() {
    if (!currentUserEmail) return;

    try {
        const response = await fetch(`/api/chat/user/${currentUserEmail}`);
        const chats = await response.json();
        
        const chatList = document.getElementById('chatList');
        chatList.innerHTML = '';

        if (chats.length === 0) {
            chatList.innerHTML = '<p class="no-chats">No conversations yet</p>';
            return;
        }

        chats.forEach(chat => {
            const unreadCount = chat.messages.filter(m => 
                !m.read && m.senderEmail !== currentUserEmail
            ).length;

            const chatItem = document.createElement('div');
            chatItem.className = 'chat-item';
            chatItem.innerHTML = `
                <div class="chat-item-icon">
                    <i class="fas fa-box"></i>
                </div>
                <div class="chat-item-details">
                    <h4>${chat.resourceTitle}</h4>
                    <p>${chat.messages[chat.messages.length - 1]?.content.substring(0, 50)}...</p>
                    <small>${formatTime(chat.lastActivity)}</small>
                </div>
                ${unreadCount > 0 ? `<span class="unread-badge">${unreadCount}</span>` : ''}
            `;
            
            chatItem.onclick = () => {
                openChat(chat.resourceId, chat.resourceTitle);
                toggleChatList();
            };

            chatList.appendChild(chatItem);
        });

        updateChatBadge();
    } catch (error) {
        console.error('Error loading chat list:', error);
    }
}

// Update chat notification badge
async function updateChatBadge() {
    if (!currentUserEmail) return;

    try {
        const response = await fetch(`/api/chat/user/${currentUserEmail}`);
        const chats = await response.json();
        
        let totalUnread = 0;
        chats.forEach(chat => {
            totalUnread += chat.messages.filter(m => 
                !m.read && m.senderEmail !== currentUserEmail
            ).length;
        });

        const badge = document.getElementById('chatBadge');
        if (totalUnread > 0) {
            badge.textContent = totalUnread;
            badge.style.display = 'block';
        } else {
            badge.style.display = 'none';
        }
    } catch (error) {
        console.error('Error updating badge:', error);
    }
}

// Play notification sound
function playNotificationSound() {
    const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLaiTgIGWi77eifTRAMUKfj8LZjHAY4ktfyzHksBSR3x/DdkEAKFF606+uoVRQKRp/g8r5sIQUrgc7y2ok4CBlou+3on00QDFCn4/C2YxwGOJLX8sx5LAUkd8fw3ZBAChRetOvrqFUUCkaf4PK+bCEFK4HO8tqJOAgZaLvt6J9NEAxQp+PwtmMcBjiS1/LMeSwFJHfH8N2QQAoUXrTr66hVFApGn+DyvmwhBSuBzvLaiTgIGWi77eifTRAMUKfj8LZjHAY4ktfyzHksBSR3x/DdkEAKFF606+uoVRQKRp/g8r5sIQUrgc7y2ok4CBlou+3on00QDFCn4/C2YxwGOJLX8sx5LAUkd8fw3ZBAChRetOvrqFUUCkaf4PK+bCEFK4HO8tqJOAgZaLvt6J9NEAxQp+PwtmMcBjiS1/LMeSwFJHfH8N2QQAoUXrTr66hVFApGn+DyvmwhBSuBzvLaiTgIGWi77eifTRAMUKfj8LZjHAY4ktfyzHksBSR3x/DdkEAKFF606+uoVRQKRp/g8r5sIQUrgc7y2ok4CBlou+3on00QDFCn4/C2YxwGOJLX8sx5LAUkd8fw3ZBAChRetOvrqFUUCkaf4PK+bCEFK4HO8tqJOAgZaLvt6J9NEAxQp+PwtmMcBjiS1/LMeSwFJHfH8N2QQAoUXrTr66hVFApGn+DyvmwhBSuBzvLaiTgIGWi77eifTRAMUKfj8LZjHAY4ktfyzHksBSR3x/DdkEAKFF606+uoVRQKRp/g8r5sIQU=');
    audio.volume = 0.3;
    audio.play().catch(() => {});
}

// Format timestamp
function formatTime(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;

    if (diff < 60000) return 'Just now';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    return date.toLocaleDateString();
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Close chat modal
window.closeChatModal = function() {
    const modal = document.getElementById('chatModal');
    if (modal) {
        modal.classList.remove('active');
        modal.style.display = 'none';
    }
};

// Initialize on page load
document.addEventListener('DOMContentLoaded', initializeChat);

// Update chat badge periodically
setInterval(updateChatBadge, 30000); // Every 30 seconds
