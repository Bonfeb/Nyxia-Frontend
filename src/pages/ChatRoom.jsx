import React, { useState, useEffect, useRef } from "react";
import { decryptMessage, encryptMessage } from "./CryptoUtils";
import MessageList from "./MessageList";
import MessageInput from "./MessageInput";

const ChatRoom = ({ room, user }) => {
  const [messages, setMessages] = useState([]);
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    // Connect to WebSocket
    const newSocket = new WebSocket(
      `ws://localhost:8000/ws/chat/${room.name}/`
    );

    newSocket.onmessage = (e) => {
      const data = JSON.parse(e.data);
      // Decrypt the message
      const decryptedMessage = decryptMessage(data.message);
      setMessages((prev) => [
        ...prev,
        {
          ...data,
          message: decryptedMessage,
        },
      ]);
    };

    setSocket(newSocket);

    // Load previous messages
    fetchMessages();

    return () => newSocket.close();
  }, [room]);

  const fetchMessages = async () => {
    const response = await fetch(`/api/chat/rooms/${room.id}/messages/`);
    const encryptedMessages = await response.json();

    // Decrypt all messages
    const decryptedMessages = encryptedMessages.map((msg) => ({
      ...msg,
      message: decryptMessage(msg.encrypted_content),
    }));

    setMessages(decryptedMessages);
  };

  const sendMessage = (messageText) => {
    // Encrypt the message before sending
    const encryptedMessage = encryptMessage(messageText);

    if (socket) {
      socket.send(
        JSON.stringify({
          message: encryptedMessage,
        })
      );
    }
  };

  return (
    <div className="chat-room">
      <h2>{room.name}</h2>
      <MessageList messages={messages} currentUser={user} />
      <MessageInput onSendMessage={sendMessage} />
    </div>
  );
};

export default ChatRoom;
