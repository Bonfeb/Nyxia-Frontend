import React, { useState, useEffect, useRef } from "react";
import {
  Box,
  Typography,
  IconButton,
  TextField,
  Avatar,
  Paper,
  CircularProgress,
  Card,
  Snackbar,
  Chip,
  Alert,
} from "@mui/material";
import {
  Send,
  MoreVert,
  ArrowBack,
  Phone,
  VideoCall,
  Group as GroupIcon,
} from "@mui/icons-material";
import { WebSocketService } from "../utils/websocket";
import api from "../utils/Config";

const GroupChat = ({ chat, user, onBack, isMobile = false }) => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef(null);
  const wsRef = useRef(null);

  // Fetch initial messages
  useEffect(() => {
    const fetchMessages = async () => {
      if (!chat?.id) return;

      try {
        setLoading(true);
        const token = localStorage.getItem("token");
        const response = await fetch(`/chats/${chat.id}/messages/`, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        if (!response.ok) {
          throw new Error("Failed to fetch messages");
        }

        const messagesData = await response.json();
        setMessages(messagesData);
      } catch (err) {
        setError(err.message);
        console.error("Error fetching messages:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchMessages();
  }, [chat?.id]);

  // WebSocket setup for real-time messaging
  useEffect(() => {
    if (!chat?.id || !user) return;

    const token = localStorage.getItem("token");
    const wsProtocol = window.location.protocol === "https:" ? "wss" : "ws";
    const wsUrl = `${wsProtocol}://${window.location.host}/ws/chat/direct/${chat.id}/?token=${token}`;

    const onWebSocketMessage = (data) => {
      // Handle new incoming messages
      if (data.content || data.encrypted_content) {
        setMessages((prev) => [
          ...prev,
          {
            id: data.id || Date.now(),
            content: data.content || data.encrypted_content,
            sender: data.sender,
            timestamp: data.timestamp || new Date().toISOString(),
          },
        ]);
      }
    };

    const onWebSocketOpen = () => {
      console.log("Connected to direct chat WebSocket");
    };

    const onWebSocketError = (error) => {
      console.error("WebSocket error:", error);
      setError("WebSocket connection failed");
    };

    const onWebSocketClose = (event) => {
      console.log("WebSocket disconnected:", event.code, event.reason);
    };

    // Connect to WebSocket
    wsServiceRef.current.connect(
      wsUrl,
      onWebSocketMessage,
      onWebSocketOpen,
      onWebSocketError,
      onWebSocketClose
    );

    // Cleanup on unmount
    return () => {
      wsServiceRef.current.close();
    };
  }, [chat?.id, user]);

  const handleSendMessage = async () => {
    if (!newMessage.trim() || sending) return;

    try {
      setSending(true);

      // Try to send via WebSocket first
      const wsSuccess = wsServiceRef.current.send({
        message: newMessage.trim(),
        type: "chat_message",
      });

      if (!wsSuccess) {
        // Fallback to REST API if WebSocket is not available
        const token = localStorage.getItem("token");
        const response = await api.get(`/chats/${chat.id}/messages/`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ content: newMessage.trim() }),
        });

        if (!response.ok) {
          throw new Error("Failed to send message");
        }

        const sentMessage = await response.json();
        setMessages((prev) => [...prev, sentMessage]);
      }

      setNewMessage("");
    } catch (err) {
      setError("Failed to send message");
      console.error("Error sending message:", err);
    } finally {
      setSending(false);
    }
  };

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const getGroupTitle = () => chat?.name || "Group Chat";
  const participants = chat?.members || []; // ✅ match backend model

  const isSenderMessage = (message) => message.sender?.id === user?.id;

  const formatTimestamp = (timestamp) => {
    if (!timestamp) return "";
    try {
      const messageDate = new Date(timestamp);
      return messageDate.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return "";
    }
  };

  if (!chat) {
    return (
      <Card
        sx={{
          height: "calc(100vh - 80px)",
          borderRadius: "16px",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <CircularProgress />
      </Card>
    );
  }

  return (
    <Card
      sx={{
        height: "calc(100vh - 80px)",
        borderRadius: "16px",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Header */}
      <Paper
        elevation={0}
        sx={{
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          color: "white",
          p: 2,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          {isMobile && onBack && (
            <IconButton color="inherit" onClick={onBack} size="small">
              <ArrowBack />
            </IconButton>
          )}
          <Avatar>
            <GroupIcon />
          </Avatar>
          <Box>
            <Typography variant="h6">{getGroupTitle()}</Typography>
            <Typography variant="body2">
              {participants.length} member{participants.length !== 1 ? "s" : ""}
            </Typography>
          </Box>
        </Box>
        <Box>
          <IconButton color="inherit" size="small">
            <MoreVert />
          </IconButton>
        </Box>
      </Paper>

      {/* Messages */}
      <Box sx={{ flex: 1, overflowY: "auto", p: 2 }}>
        {loading ? (
          <CircularProgress />
        ) : messages.length === 0 ? (
          <Typography>No messages yet</Typography>
        ) : (
          messages.map((message, index) => {
            const senderMessage = isSenderMessage(message);
            return (
              <Box
                key={message.id || index}
                sx={{
                  display: "flex",
                  justifyContent: senderMessage ? "flex-end" : "flex-start",
                  mb: 1,
                }}
              >
                <Paper
                  sx={{
                    maxWidth: "70%",
                    p: 1.5,
                    borderRadius: senderMessage
                      ? "18px 18px 4px 18px"
                      : "18px 18px 18px 4px",
                    bgcolor: senderMessage ? "#d9fdd3" : "white",
                  }}
                >
                  {!senderMessage && (
                    <Typography
                      variant="caption"
                      sx={{ color: "#25d366", fontWeight: 600 }}
                    >
                      {message.sender?.username || "Unknown"}
                    </Typography>
                  )}
                  <Typography>{message.content}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    {formatTimestamp(message.timestamp)}
                  </Typography>
                </Paper>
              </Box>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </Box>

      {/* Input */}
      <Paper sx={{ p: 2, bgcolor: "#f0f2f5" }}>
        <Box sx={{ display: "flex", alignItems: "center" }}>
          <TextField
            fullWidth
            multiline
            maxRows={4}
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type a message..."
          />
          <IconButton
            onClick={handleSendMessage}
            disabled={!newMessage.trim() || sending}
            sx={{ ml: 1, bgcolor: "#25d366", color: "white" }}
          >
            {sending ? (
              <CircularProgress size={16} color="inherit" />
            ) : (
              <Send />
            )}
          </IconButton>
        </Box>
      </Paper>

      <Snackbar
        open={!!error}
        autoHideDuration={6000}
        onClose={() => setError(null)}
      >
        <Alert severity="error">{error}</Alert>
      </Snackbar>
    </Card>
  );
};

export default GroupChat;
