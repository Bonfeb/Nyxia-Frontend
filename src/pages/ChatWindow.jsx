import React, { useState, useEffect, useRef } from "react";
import {
  Box,
  Typography,
  IconButton,
  TextField,
  Avatar,
  Chip,
  Paper,
  CircularProgress,
  useTheme,
  useMediaQuery,
  Divider,
} from "@mui/material";
import {
  Send,
  AttachFile,
  EmojiEmotions,
  MoreVert,
  VideoCall,
  Phone,
  ArrowBack,
} from "@mui/icons-material";

const ChatWindow = ({
  chat,
  user,
  api,
  encryptMessage,
  decryptMessage,
  isMobile,
  onBack,
}) => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [socket, setSocket] = useState(null);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);
  const theme = useTheme();

  useEffect(() => {
    if (chat && chat.id) {
      fetchMessages();
      connectWebSocket();
    }
    return () => {
      if (socket) socket.close();
    };
  }, [chat]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const fetchMessages = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("authToken");
      const response = await api.get(`/chats/${chat.id}/messages/`, {
        headers: { Authorization: `Token ${token}` },
      });
      const decryptedMessages = response.data.map((msg) => ({
        ...msg,
        content: decryptMessage(msg.encrypted_content, chat.id),
      }));
      setMessages(decryptedMessages);
    } catch (error) {
      console.error("Error fetching messages:", error);
    } finally {
      setLoading(false);
    }
  };

  const connectWebSocket = () => {
    if (socket) socket.close();
    const token = localStorage.getItem("authToken");
    const newSocket = new WebSocket(
      `ws://localhost:8000/ws/chat/${chat.id}/?token=${token}`
    );

    newSocket.onmessage = (e) => {
      const data = JSON.parse(e.data);
      const decryptedMessage = decryptMessage(data.message, chat.id);
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now(),
          content: decryptedMessage,
          sender: { id: data.sender_id, username: data.sender },
          timestamp: new Date().toISOString(),
        },
      ]);
    };

    newSocket.onerror = (e) => console.error("WebSocket error:", e);
    setSocket(newSocket);
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || sending) return;

    try {
      setSending(true);
      const encryptedMessage = encryptMessage(newMessage, chat.id);
      const token = localStorage.getItem("authToken");

      const payload = {
        encrypted_content: encryptedMessage,
        message_type: chat.is_group_chat ? "group" : "direct",
        ...(chat.is_group_chat ? { group_chat: chat.id } : { chat: chat.id }),
      };

      // Send via WebSocket for real-time delivery
      if (socket && socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify({ message: encryptedMessage }));
      }

      // Also send via API for persistence
      await api.post(`/chats/${chat.id}/messages/`, payload, {
        headers: { Authorization: `Token ${token}` },
      });

      setNewMessage("");
    } catch (error) {
      console.error("Error sending message:", error);
    } finally {
      setSending(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const getChatTitle = () => {
    if (!chat) return "Loading...";
    return chat.is_group_chat
      ? chat.name || "Group Chat"
      : chat.other_participant?.username || "Direct Chat";
  };

  const formatTimestamp = (timestamp) => {
    if (!timestamp) return "";
    try {
      const messageDate = new Date(timestamp);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (messageDate >= today) {
        return messageDate.toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        });
      } else {
        return messageDate.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        });
      }
    } catch (error) {
      return "";
    }
  };

  const formatDateSeparator = (timestamp) => {
    if (!timestamp) return "";
    try {
      const messageDate = new Date(timestamp);
      const today = new Date();
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);

      if (messageDate.toDateString() === today.toDateString()) {
        return "Today";
      } else if (messageDate.toDateString() === yesterday.toDateString()) {
        return "Yesterday";
      } else {
        return messageDate.toLocaleDateString("en-US", {
          weekday: "long",
          month: "long",
          day: "numeric",
          year: "numeric",
        });
      }
    } catch (error) {
      return "";
    }
  };

  const getChatSubtitle = () => {
    if (!chat) return "Loading...";
    if (chat.is_group_chat) {
      return `${chat.participants?.length || 0} participants`;
    }
    return "last seen recently";
  };

  const getAvatarText = () => {
    return getChatTitle().charAt(0).toUpperCase();
  };

  // Safe message sender check
  const isSenderMessage = (message) => {
    return message.sender?.id === user?.id;
  };

  // Safe group chat check
  const isGroupChat = () => {
    return chat?.is_group_chat || false;
  };

  if (!chat) {
    return (
      <Box
        sx={{
          height: "100%",
          display: "flex",
          flexDirection: "column",
          bgcolor: "#efeae2",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <CircularProgress />
        <Typography variant="body2" sx={{ mt: 2 }}>
          Loading chat...
        </Typography>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        bgcolor: "#efeae2",
        position: "relative",
      }}
    >
      {/* Enhanced Header */}
      <Paper
        elevation={0}
        sx={{
          p: { xs: 1, sm: 2 },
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
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: { xs: 1, sm: 2 },
            }}
          >
            {isMobile && onBack && (
              <IconButton
                color="inherit"
                onClick={onBack}
                size="small"
                sx={{ mr: 1 }}
              >
                <ArrowBack />
              </IconButton>
            )}

            <Avatar
              sx={{
                bgcolor: "rgba(255,255,255,0.2)",
                border: "2px solid rgba(255,255,255,0.3)",
                width: { xs: 32, sm: 40 },
                height: { xs: 32, sm: 40 },
                fontSize: { xs: "0.9rem", sm: "1.1rem" },
                fontWeight: 600,
              }}
            >
              {getAvatarText()}
            </Avatar>

            <Box sx={{ minWidth: 0 }}>
              <Typography
                variant={isMobile ? "subtitle1" : "h6"}
                sx={{
                  fontWeight: 600,
                  fontSize: { xs: "1rem", sm: "1.25rem" },
                  lineHeight: 1.2,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                  maxWidth: { xs: 150, sm: 200, md: 300 },
                }}
              >
                {getChatTitle()}
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  opacity: 0.8,
                  fontSize: { xs: "0.75rem", sm: "0.875rem" },
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {getChatSubtitle()}
              </Typography>
            </Box>
          </Box>

          <Box sx={{ display: "flex", gap: { xs: 0.5, sm: 1 } }}>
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

      {/* Messages Container */}
      <Box
        sx={{
          flex: 1,
          overflow: "auto",
          p: { xs: 1, sm: 2 },
          background: `
            linear-gradient(135deg, #efeae2 0%, #f0f2f5 100%),
            url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23d9d9d9' fill-opacity='0.02'%3E%3Cpath d='M30 0L40 10L30 20L20 10z'/%3E%3C/g%3E%3C/svg%3E")
          `,
          backgroundBlendMode: "multiply",
        }}
      >
        {loading ? (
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
        ) : (
          <>
            {messages.map((message, index) => {
              const senderMessage = isSenderMessage(message);
              const prevMessage = messages[index - 1];
              const showDateSeparator =
                !prevMessage ||
                new Date(message.timestamp).toDateString() !==
                  new Date(prevMessage.timestamp).toDateString();

              return (
                <React.Fragment key={message.id || index}>
                  {showDateSeparator && (
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "center",
                        my: { xs: 2, sm: 3 },
                      }}
                    >
                      <Chip
                        label={formatDateSeparator(message.timestamp)}
                        size="small"
                        sx={{
                          bgcolor: "rgba(255, 255, 255, 0.8)",
                          color: "text.secondary",
                          fontSize: { xs: "0.7rem", sm: "0.75rem" },
                          height: { xs: 24, sm: 28 },
                          boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                        }}
                      />
                    </Box>
                  )}

                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: senderMessage ? "flex-end" : "flex-start",
                      mb: { xs: 0.5, sm: 1 },
                      mx: { xs: 0, sm: 1 },
                    }}
                  >
                    <Paper
                      elevation={1}
                      sx={{
                        maxWidth: { xs: "85%", sm: "70%", md: "65%" },
                        p: { xs: 1, sm: 1.5 },
                        borderRadius: senderMessage
                          ? "18px 18px 4px 18px"
                          : "18px 18px 18px 4px",
                        bgcolor: senderMessage ? "#d9fdd3" : "white",
                        position: "relative",
                        boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                        transition: "transform 0.2s ease",
                        "&:hover": {
                          transform: "scale(1.02)",
                        },
                      }}
                    >
                      {/* Group chat sender name */}
                      {isGroupChat() && !senderMessage && (
                        <Typography
                          variant="caption"
                          sx={{
                            color: "#25d366",
                            fontWeight: 600,
                            fontSize: { xs: "0.7rem", sm: "0.75rem" },
                            mb: 0.5,
                            display: "block",
                          }}
                        >
                          {message.sender?.username || "Unknown"}
                        </Typography>
                      )}

                      {/* Message content */}
                      <Typography
                        variant="body1"
                        sx={{
                          color: "#111b21",
                          fontSize: { xs: "0.875rem", sm: "1rem" },
                          lineHeight: 1.4,
                          wordBreak: "break-word",
                          whiteSpace: "pre-wrap",
                          mb: 1,
                        }}
                      >
                        {message.content}
                      </Typography>

                      {/* Message info */}
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "flex-end",
                          gap: 0.5,
                          mt: 0.5,
                        }}
                      >
                        <Typography
                          variant="caption"
                          sx={{
                            color: "#667781",
                            fontSize: { xs: "0.7rem", sm: "0.75rem" },
                          }}
                        >
                          {formatTimestamp(message.timestamp)}
                        </Typography>

                        {senderMessage && (
                          <Box
                            sx={{
                              color: "#53bdeb",
                              display: "flex",
                              alignItems: "center",
                              ml: 0.5,
                            }}
                          >
                            <svg
                              width="16"
                              height="15"
                              viewBox="0 0 16 15"
                              fill="currentColor"
                              style={{ fontSize: isMobile ? 12 : 14 }}
                            >
                              <path d="M15.01 3.316l-.478-.372a.365.365 0 0 0-.51.063L8.666 9.879a.32.32 0 0 1-.484.033l-.358-.325a.319.319 0 0 0-.484.032l-.378.483a.418.418 0 0 0 .036.541l1.32 1.266c.143.14.361.125.484-.033l6.272-8.048a.366.366 0 0 0-.063-.51zm-4.1 0l-.478-.372a.365.365 0 0 0-.51.063L4.566 9.879a.32.32 0 0 1-.484.033L1.891 7.769a.319.319 0 0 0-.484.032l-.378.483a.418.418 0 0 0 .036.541l2.541 2.466c.143.14.361.125.484-.033l6.272-8.048a.365.365 0 0 0-.063-.51z" />
                            </svg>
                          </Box>
                        )}
                      </Box>
                    </Paper>
                  </Box>
                </React.Fragment>
              );
            })}
            <div ref={messagesEndRef} />
          </>
        )}
      </Box>

      {/* Enhanced Input Area */}
      <Paper
        elevation={2}
        sx={{
          p: { xs: 1, sm: 2 },
          bgcolor: "#f0f2f5",
          borderRadius: 0,
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "flex-end",
            gap: { xs: 1, sm: 2 },
            position: "relative",
          }}
        >
          {/* Attachment button - desktop only */}
          {!isMobile && (
            <IconButton
              size="small"
              sx={{
                color: "#667781",
                "&:hover": { color: "#667eea" },
              }}
            >
              <AttachFile />
            </IconButton>
          )}

          {/* Message input */}
          <Box sx={{ flex: 1, position: "relative" }}>
            <TextField
              fullWidth
              multiline
              maxRows={4}
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type a message"
              variant="outlined"
              size={isMobile ? "small" : "medium"}
              disabled={sending}
              sx={{
                "& .MuiOutlinedInput-root": {
                  borderRadius: "25px",
                  bgcolor: "white",
                  pr: { xs: 6, sm: 7 },
                  fontSize: { xs: "0.875rem", sm: "1rem" },
                  transition: "all 0.3s ease",
                  "&:hover": {
                    transform: "translateY(-1px)",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                  },
                  "&.Mui-focused": {
                    transform: "translateY(-1px)",
                    boxShadow: "0 4px 20px rgba(102, 126, 234, 0.2)",
                  },
                  "& .MuiOutlinedInput-notchedOutline": {
                    borderColor: "transparent",
                  },
                  "&:hover .MuiOutlinedInput-notchedOutline": {
                    borderColor: "#667eea",
                  },
                  "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                    borderColor: "#667eea",
                    borderWidth: "2px",
                  },
                },
                "& .MuiInputBase-input": {
                  py: { xs: 1, sm: 1.5 },
                },
              }}
            />

            {/* Send button */}
            <IconButton
              onClick={sendMessage}
              disabled={!newMessage.trim() || sending}
              size={isMobile ? "small" : "medium"}
              sx={{
                position: "absolute",
                right: { xs: 4, sm: 8 },
                top: "50%",
                transform: "translateY(-50%)",
                bgcolor: "#25d366",
                color: "white",
                width: { xs: 32, sm: 40 },
                height: { xs: 32, sm: 40 },
                transition: "all 0.3s ease",
                "&:hover": {
                  bgcolor: "#128c7e",
                  transform: "translateY(-50%) scale(1.1)",
                  boxShadow: "0 4px 12px rgba(37, 211, 102, 0.4)",
                },
                "&:disabled": {
                  bgcolor: "#ccc",
                  color: "#666",
                  transform: "translateY(-50%)",
                },
              }}
            >
              {sending ? (
                <CircularProgress size={isMobile ? 16 : 20} color="inherit" />
              ) : (
                <Send sx={{ fontSize: { xs: 16, sm: 20 } }} />
              )}
            </IconButton>
          </Box>

          {/* Emoji button - desktop only */}
          {!isMobile && (
            <IconButton
              size="small"
              sx={{
                color: "#667781",
                "&:hover": { color: "#667eea" },
              }}
            >
              <EmojiEmotions />
            </IconButton>
          )}
        </Box>
      </Paper>
    </Box>
  );
};

export default ChatWindow;
