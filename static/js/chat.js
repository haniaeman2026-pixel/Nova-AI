
const chatForm = document.getElementById("chatForm");
const messageInput = document.getElementById("messageInput");
const messagesContainer = document.getElementById("messages");

const welcomeScreen = document.getElementById("welcomeScreen");
const typingIndicator = document.getElementById("typingIndicator");

const sendBtn = document.getElementById("sendBtn");
const newChatBtn = document.getElementById("newChatBtn");
const clearBtn = document.getElementById("clearBtn");

let conversation = [];
let isLoading = false;


// Create message element
function addMessage(role, content) {

    welcomeScreen.classList.add("hidden");

    const message = document.createElement("div");
    message.className = `message ${role}`;

    const avatar = document.createElement("div");
    avatar.className = "message-avatar";
    avatar.textContent = role === "user" ? "YOU" : "AI";

    const messageContent = document.createElement("div");
    messageContent.className = "message-content";

    const name = document.createElement("div");
    name.className = "message-name";
    name.textContent = role === "user" ? "You" : "Nova AI";

    const text = document.createElement("div");
    text.className = "message-text";
    text.textContent = content;

    messageContent.appendChild(name);
    messageContent.appendChild(text);

    message.appendChild(avatar);
    message.appendChild(messageContent);

    messagesContainer.appendChild(message);

    scrollToBottom();
}


// Scroll chat
function scrollToBottom() {
    const chatArea = document.getElementById("chatArea");

    chatArea.scrollTop = chatArea.scrollHeight;
}


// Send message
async function sendMessage(text) {

    if (isLoading || !text.trim()) return;

    const userMessage = text.trim();

    conversation.push({
        role: "user",
        content: userMessage
    });

    addMessage("user", userMessage);

    messageInput.value = "";
    messageInput.style.height = "auto";

    isLoading = true;
    sendBtn.disabled = true;

    typingIndicator.classList.remove("hidden");
    scrollToBottom();

    try {

        // Keep the latest 20 messages
        const messages = conversation.slice(-20);

        const response = await fetch("/chat", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                messages: messages
            })

        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Something went wrong");
        }

        if (typeof data.response !== "string" || !data.response.trim()) {
            throw new Error("Invalid AI response");
        }

        conversation.push({
            role: "assistant",
            content: data.response
        });

        addMessage("assistant", data.response);

    } catch (error) {

        console.error("Chat error:", error);

        addMessage(
            "assistant",
            "Sorry, I couldn't generate a response. Please check your connection and try again."
        );

    } finally {

        typingIndicator.classList.add("hidden");

        isLoading = false;
        sendBtn.disabled = false;

        messageInput.focus();
        scrollToBottom();

    }
}


// Form submit
chatForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const text = messageInput.value;

    sendMessage(text);

});


// Enter to send, Shift + Enter for new line
messageInput.addEventListener("keydown", function(event) {

    if (event.key === "Enter" && !event.shiftKey) {

        event.preventDefault();

        chatForm.requestSubmit();

    }

});


// Auto resize textarea
messageInput.addEventListener("input", function() {

    this.style.height = "auto";

    this.style.height =
        Math.min(this.scrollHeight, 140) + "px";

});


// New Chat
function clearConversation() {

    if (isLoading) return;

    conversation = [];

    messagesContainer.innerHTML = "";

    welcomeScreen.classList.remove("hidden");

    messageInput.value = "";
    messageInput.focus();

}

newChatBtn.addEventListener("click", clearConversation);


// Clear Chat
clearBtn.addEventListener("click", clearConversation);


// Suggestion buttons
document.querySelectorAll(".suggestion").forEach(button => {

    button.addEventListener("click", function() {

        const prompt = this.dataset.prompt;

        sendMessage(prompt);

    });

});
