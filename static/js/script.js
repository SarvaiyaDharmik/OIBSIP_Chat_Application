const socket = io();

const chatBox = document.getElementById("chat-box");
const messageInput = document.getElementById("message");
const usernameInput = document.getElementById("username");
const onlineCount = document.getElementById("online-count");
const typingStatus = document.getElementById("typing-status");

const chatHistory = document.getElementById("chat-history");
const newChatBtn = document.getElementById("new-chat-btn");

/* Join */

window.onload = function(){

    const username = prompt("Enter Your Name");

    if(username){

        usernameInput.value = username;

        socket.emit("join", {
            username: username
        });

    }

}

/* Send Message */

function sendMessage() {

    const username = usernameInput.value.trim();
    const message = messageInput.value.trim();

    const imageInput = document.getElementById("image-input");

    if(username === ""){
        return;
    }

    if(imageInput.files.length > 0){

        const file = imageInput.files[0];

        const reader = new FileReader();

        reader.onload = function(e){

            socket.emit("message", {
                username: username,
                message: message,
                image: e.target.result
            });

        };

        reader.readAsDataURL(file);

        imageInput.value = "";
    }

    else{

        socket.emit("message", {
            username: username,
            message: message,
            image: null
        });

    }

    messageInput.value = "";

    /* Sound */

    const audio = new Audio("https://actions.google.com/sounds/v1/cartoon/pop.ogg");

    audio.play();
}

/* Receive Message */

socket.on("message", function(data){

    const div = document.createElement("div");

    const myName = usernameInput.value.trim();

    if(data.username === myName){
        div.classList.add("message", "right");
    }

    else{
        div.classList.add("message", "left");
    }

    div.innerHTML = `
        <strong>${data.username}</strong><br>

        ${data.message ? data.message : ""}

        ${data.image ? `<br><img src="${data.image}" class="chat-image">` : ""}

        <div class="time">${data.time}</div>
    `;

    chatBox.appendChild(div);

    chatBox.scrollTop = chatBox.scrollHeight;

    /* Save History */

    if(data.message){

        saveChatHistory(data.message);

    }

});

/* Save Chat History */

function saveChatHistory(message){

    const div = document.createElement("div");

    div.classList.add("chat-item");

    div.innerText = message;

    chatHistory.appendChild(div);

}

/* New Chat */

newChatBtn.addEventListener("click", () => {

    chatBox.innerHTML = "";

});

/* Enter Key */

messageInput.addEventListener("keypress", function(e){

    if(e.key === "Enter"){
        sendMessage();
    }

});

/* Online Users */

socket.on("online_users", function(count){

    onlineCount.innerText = count;

});

/* Emoji */

function addEmoji(emoji){

    messageInput.value += emoji;

}

/* Emoji Picker */

const emojiBtn = document.getElementById("emoji-btn");

const emojiPicker = document.getElementById("emoji-picker");

emojiBtn.addEventListener("click", () => {

    if(emojiPicker.style.display === "block"){

        emojiPicker.style.display = "none";
    }

    else{

        emojiPicker.style.display = "block";
    }

});

/* Typing */

messageInput.addEventListener("input", () => {

    const username = usernameInput.value.trim();

    socket.emit("typing", {
        username: username
    });

});

socket.on("typing", function(data){

    const myName = usernameInput.value.trim();

    if(data.username !== myName){

        typingStatus.innerHTML = `${data.username} is typing...`;

        setTimeout(() => {
            typingStatus.innerHTML = "";
        }, 1000);

    }

});

/* Theme */

const themeBtn = document.getElementById("theme-btn");

themeBtn.addEventListener("click", () => {

    document.body.classList.toggle("light-mode");

    if(document.body.classList.contains("light-mode")){
        themeBtn.innerHTML = "☀️";
    }

    else{
        themeBtn.innerHTML = "🌙";
    }

});