import React, { useState, useEffect, useRef } from "react";
import {
  Box,
  Typography,
  IconButton,
  TextField,
  Avatar,
  Paper,
  CircularProgress,
  Snackbar,
  Alert,
  Card,
} from "@mui/material";
import {
  Send,
  MoreVert,
  ArrowBack,
  Phone,
  VideoCall,
} from "@mui/icons-material";
import api from "../utils/Config";
import { WebSocketService } from "../utils/websocket";

const U2UChat = ({
  chat,
  user,
  initialMessages = [],
  onSendMessage,
  onBack,
  loading: propLoading = false,
  isMobile = false,
}) => {
  const [messages, setMessages] = useState(initialMessages);
  const [loading, setLoading] = useState(true);
  const [newMessage, setNewMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);
  const messagesEndRef = useRef(null);
  const wsServiceRef = useRef(new WebSocketService());

  // Sync parent messages
  useEffect(() => {
    if (initialMessages.length > 0) {
      setMessages(initialMessages);
    }
  }, [initialMessages]);

  // Fetch messages when chat changes
  useEffect(() => {
    const fetchMessages = async () => {
      if (!chat?.id) return;

      try {
        setLoading(true);
        // Use axios properly - no need for manual headers since Config.js handles auth
        const response = await api.get(`/chats/${chat.id}/messages/`);

        // axios returns response.data directly
        const messagesData = response.data;
        setMessages(messagesData);
        setError(null);
      } catch (err) {
        setError(err.response?.data?.detail || err.message);
        console.error("Error fetching messages:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchMessages();
  }, [chat?.id]);

  // WebSocket setup using WebSocketService
  useEffect(() => {
    if (!chat?.id) return;

    const token = localStorage.getItem("token");
    if (!token) {
      setError("No authentication token found");
      return;
    }

    // Generate WebSocket URL matching your Django consumer pattern
    const wsProtocol = window.location.protocol === "https:" ? "wss" : "ws";
    const wsHost =
      window.location.hostname === "localhost"
        ? "localhost:8000"
        : window.location.host;

    // Extract the actual chat ID (remove any prefixes)
    const chatId = chat.id.toString().replace(/^direct_/, "");
    const wsUrl = `${wsProtocol}://${wsHost}/ws/chats/direct/${chatId}/?token=${token}`;

    const onWebSocketMessage = (data) => {
      console.log("WebSocket message received:", data);

      if (data.type === "chat.message" && data.message) {
        setMessages((prev) => [...prev, data.message]);
      }
    };

    const onWebSocketOpen = () => {
      console.log("WebSocket connected successfully");
    };

    const onWebSocketError = (error) => {
      console.error("WebSocket error:", error);
      setError("WebSocket connection failed");
    };

    const onWebSocketClose = (event) => {
      console.log("WebSocket closed:", event.code, event.reason);
    };

    // Connect using WebSocketService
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
  }, [chat?.id]);

  const handleSendMessage = async () => {
    if (!newMessage.trim() || sending) return;

    try {
      setSending(true);

      // Try to send via WebSocket first
      const wsSuccess = wsServiceRef.current.send({
        type: "chat.message",
        message: newMessage.trim(),
      });

      if (!wsSuccess) {
        // Fallback to REST API if WebSocket is not available
        const response = await api.post(`/chats/${chat.id}/messages/`, {
          content: newMessage.trim(),
        });

        // Add the sent message to local state
        setMessages((prev) => [...prev, response.data]);
      }

      setNewMessage("");
      if (onSendMessage) {
        onSendMessage({
          type: "chat.message",
          content: newMessage.trim(),
          sender: user,
        });
      }
    } catch (error) {
      setError("Failed to send message");
      console.error("Error sending message:", error);
    } finally {
      setSending(false);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const getChatTitle = () => {
    if (!chat) return "Loading...";
    if (chat.is_group_chat) {
      return chat.name || "Group Chat";
    }
    return (
      chat.other_participant?.username ||
      chat.other_user?.username ||
      "Direct Chat"
    );
  };

  const getChatSubtitle = () => {
    if (!chat) return "Loading...";
    if (chat.is_group_chat) {
      return `${chat.participants?.length || 0} participants`;
    }
    return "last seen recently";
  };

  const getAvatarText = () => getChatTitle().charAt(0).toUpperCase();

  const isSenderMessage = (message) => message.sender?.id === user?.id;

  const formatTimestamp = (timestamp) => {
    if (!timestamp) return "";
    try {
      const messageDate = new Date(timestamp);
      const now = new Date();
      const diffTime = Math.abs(now - messageDate);
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays === 0) {
        return messageDate.toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        });
      } else if (diffDays === 1) {
        return "Yesterday";
      } else {
        return messageDate.toLocaleDateString([], {
          month: "short",
          day: "numeric",
        });
      }
    } catch (error) {
      return "";
    }
  };

  if (!chat) {
    return (
      <Card
        sx={{
          height: "calc(100vh - 80px)",
          borderRadius: "16px",
          boxShadow: "0 8px 32px rgba(0,0,0,0.1)",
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
        boxShadow: "0 8px 32px rgba(0,0,0,0.1)",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Header */}
      <Paper
        elevation={0}
        sx={{
          p: 2,
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          color: "white",
          borderRadius: 0,
        }}
      >
        <Box
          sx={{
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
            <Avatar
              sx={{
                bgcolor: "rgba(255,255,255,0.2)",
                border: "2px solid rgba(255,255,255,0.3)",
                width: 48,
                height: 48,
                fontSize: "1.2rem",
                fontWeight: 600,
              }}
            >
              {getAvatarText()}
            </Avatar>
            <Box>
              <Typography
                variant="h6"
                sx={{ fontWeight: 600, fontSize: "1.25rem" }}
              >
                {getChatTitle()}
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.8 }}>
                {getChatSubtitle()}
              </Typography>
            </Box>
          </Box>
          <Box sx={{ display: "flex", gap: 1 }}>
            {!isMobile && (
              <>
                <IconButton color="inherit" size="small">
                  <VideoCall />
                </IconButton>
                <IconButton color="inherit" size="small">
                  <Phone />
                </IconButton>
              </>
            )}
            <IconButton color="inherit" size="small">
              <MoreVert />
            </IconButton>
          </Box>
        </Box>
      </Paper>

      {/* Messages */}
      <Box sx={{ flex: 1, overflow: "auto", p: 2 }}>
        {loading || propLoading ? (
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              height: "100%",
              flexDirection: "column",
              gap: 2,
            }}
          >
            <CircularProgress size={40} />
            <Typography variant="body2" color="text.secondary">
              Loading messages...
            </Typography>
          </Box>
        ) : messages.length === 0 ? (
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              height: "100%",
              flexDirection: "column",
              gap: 2,
            }}
          >
            <Typography variant="h6" color="text.secondary">
              No messages yet
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Start the conversation!
            </Typography>
          </Box>
        ) : (
          <>
            {messages.map((message, index) => {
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
                    <Typography variant="body1" sx={{ mb: 1 }}>
                      {message.content}
                    </Typography>
                    <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
                      <Typography variant="caption" sx={{ color: "#667781" }}>
                        {formatTimestamp(message.timestamp)}
                      </Typography>
                    </Box>
                  </Paper>
                </Box>
              );
            })}
            <div ref={messagesEndRef} />
          </>
        )}
      </Box>

      {/* Input */}
      <Paper sx={{ p: 2, bgcolor: "#f0f2f5" }}>
        <Box sx={{ display: "flex", alignItems: "flex-end", gap: 2 }}>
          <TextField
            fullWidth
            multiline
            maxRows={4}
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type a message"
            size="small"
            disabled={sending}
          />
          <IconButton
            onClick={handleSendMessage}
            disabled={!newMessage.trim() || sending}
            sx={{
              bgcolor: "#25d366",
              color: "white",
              "&:hover": { bgcolor: "#128c7e" },
              "&:disabled": { bgcolor: "#ccc", color: "#666" },
            }}
          >
            {sending ? (
              <CircularProgress size={16} color="inherit" />
            ) : (
              <Send />
            )}
          </IconButton>
        </Box>
      </Paper>

      {/* Error Snackbar */}
      <Snackbar
        open={!!error}
        autoHideDuration={6000}
        onClose={() => setError(null)}
      >
        <Alert severity="error" onClose={() => setError(null)}>
          {error}
        </Alert>
      </Snackbar>
    </Card>
  );
};

export default U2UChat;
