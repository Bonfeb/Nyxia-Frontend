import React, { useState, useEffect } from "react";
import {
  Card,
  Box,
  Typography,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Avatar,
  Badge,
  Chip,
  Button,
  CircularProgress,
} from "@mui/material";
import { Chat as ChatIcon, Group as GroupIcon } from "@mui/icons-material";
import Header from "../components/Header";
import api from "../utils/Config";

const Home = ({ chats = [], onChatSelect, user }) => {
  const [sortedChats, setSortedChats] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  const handleRetry = () => {
    setError(null);
    setLoading(true);
    window.location.reload();
  };

  useEffect(() => {
    const fetchChats = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("token");

        const [directChatsResponse, groupChatsResponse] = await Promise.all([
          api.get("/chats/", {
            headers: {
              Authorization: `Token ${token}`,
            },
          }),
          api.get("/group-chats/", {
            headers: {
              Authorization: `Token ${token}`,
            },
          }),
        ]);

        const directChats = directChatsResponse.data;
        const groupChats = groupChatsResponse.data;

        const allChats = [
          ...directChats.map((chat) => ({ ...chat, is_group_chat: false })),
          ...groupChats.map((chat) => ({ ...chat, is_group_chat: true })),
        ];

        setSortedChats(allChats);
      } catch (err) {
        setError(err.message);
        console.error("Error fetching chats:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchChats();
  }, []);

  useEffect(() => {
    if (!chats || !Array.isArray(chats)) {
      setSortedChats([]);
      return;
    }

    const sorted = [...chats].sort((a, b) => {
      const timeA = a.last_message?.timestamp || a.updated_at || a.created_at;
      const timeB = b.last_message?.timestamp || b.updated_at || b.created_at;

      if (!timeA && !timeB) return 0;
      if (!timeA) return 1;
      if (!timeB) return -1;

      return new Date(timeB).getTime() - new Date(timeA).getTime();
    });

    setSortedChats(sorted);
  }, [chats]);

  const getChatName = (chat) => {
    if (chat.is_group_chat) return chat.name || "Group Chat";

    if (chat.other_user) return chat.other_user.username || chat.other_user;
    if (chat.other_member)
      return chat.other_member.username || chat.other_member;
    if (chat.other_participant)
      return chat.other_participant.username || chat.other_participant;

    if (chat.participants && Array.isArray(chat.participants)) {
      const otherUser = chat.participants.find((p) => p.id !== user?.id);
      if (otherUser) return otherUser.username;
    }

    return "Unknown User";
  };

  const getAvatarText = (chat) => getChatName(chat).charAt(0).toUpperCase();

  const getLastMessageText = (chat) => {
    if (!chat.last_message) return "No messages yet";
    const senderName = chat.last_message.sender?.username || "Unknown";
    const messageContent =
      chat.last_message.content ||
      (chat.last_message.encrypted_content ? "[Encrypted message]" : "");
    return chat.is_group_chat && senderName !== "Unknown"
      ? `${senderName}: ${messageContent}`
      : messageContent || "No messages yet";
  };

  const formatTimestamp = (chat) => {
    const timestamp =
      chat.last_message?.timestamp || chat.updated_at || chat.created_at;
    if (!timestamp) return "";
    const messageDate = new Date(timestamp);
    const now = new Date();
    const diffDays = Math.floor(
      Math.abs(now - messageDate) / (1000 * 60 * 60 * 24)
    );

    if (diffDays === 0) {
      return messageDate.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
    } else if (diffDays === 1) return "Yesterday";
    else if (diffDays < 7)
      return messageDate.toLocaleDateString([], { weekday: "short" });
    else
      return messageDate.toLocaleDateString([], {
        month: "short",
        day: "numeric",
      });
  };

  const getUnreadCount = (chat) =>
    chat.unread_count || chat.unread_messages_count || 0;

  if (loading) {
    return (
      <Card
        sx={{
          height: "calc(100vh - 80px)",
          borderRadius: "16px",
          boxShadow: "0 8px 32px rgba(0,0,0,0.1)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)",
        }}
      >
        <Box sx={{ textAlign: "center", p: 4 }}>
          <CircularProgress size={60} />
          <Typography variant="h6" sx={{ mt: 2 }} component="div">
            Loading conversations...
          </Typography>
        </Box>
      </Card>
    );
  }

  if (error) {
    return (
      <Card
        sx={{
          height: "calc(100vh - 80px)",
          borderRadius: "16px",
          boxShadow: "0 8px 32px rgba(0,0,0,0.1)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)",
        }}
      >
        <Box sx={{ textAlign: "center", p: 4 }}>
          <Typography variant="h6" color="error" sx={{ mb: 2 }} component="div">
            Error loading conversations
          </Typography>
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ mb: 3 }}
            component="div"
          >
            {error}
          </Typography>
          <Button variant="contained" onClick={handleRetry} sx={{ mr: 2 }}>
            Try Again
          </Button>
          <Button
            variant="outlined"
            onClick={() => {
              localStorage.removeItem("token");
              window.location.reload();
            }}
          >
            Login Again
          </Button>
        </Box>
      </Card>
    );
  }

  if (sortedChats.length === 0) {
    return (
      <Card
        sx={{
          height: "calc(100vh - 80px)",
          borderRadius: "16px",
          boxShadow: "0 8px 32px rgba(0,0,0,0.1)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #575a5eff 0%, #71767eff 100%)",
        }}
      >
        <Box sx={{ textAlign: "center", p: 4 }}>
          <Box
            sx={{
              width: 120,
              height: 120,
              borderRadius: "50%",
              background: "linear-gradient(135deg, #185a4cff 0%, #09583eff 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 24px",
              boxShadow: "0 8px 32px rgba(102, 126, 234, 0.3)",
            }}
          >
            <ChatIcon sx={{ fontSize: 48, color: "white" }} />
          </Box>
          <Typography
            variant="h4"
            component="div"
            sx={{
              fontWeight: 700,
              background: "linear-gradient(180deg, #045804ff 0%, #35750aff 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              mb: 2,
            }}
          >
            Welcome to Nyxia
          </Typography>
          <Typography
            variant="body1"
            component="div"
            sx={{
              color: "text.secondary",
              maxWidth: 300,
              mx: "auto",
              lineHeight: 1.6,
            }}
          >
            Start a conversation to begin chatting with end-to-end encryption
          </Typography>
        </Box>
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
      <Header />
      <Box
        sx={{
          p: 3,
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          color: "white",
        }}
      >
        <Typography
          variant="h5"
          sx={{ fontWeight: 600, mb: 1 }}
          component="div"
        >
          Conversations
        </Typography>
        <Typography variant="body2" sx={{ opacity: 0.9 }} component="div">
          {sortedChats.length} conversation
          {sortedChats.length !== 1 ? "s" : ""}
        </Typography>
      </Box>

      <List sx={{ overflow: "auto", p: 0, flex: 1 }}>
        {sortedChats.map((chat) => {
          const unreadCount = getUnreadCount(chat);
          return (
            <ListItem
              button
              key={chat.id}
              onClick={() => onChatSelect(chat)}
              sx={{
                borderBottom: 1,
                borderColor: "divider",
                py: 2,
                px: 3,
                "&:hover": {
                  backgroundColor: "primary.light",
                  transform: "translateX(4px)",
                },
                transition: "all 0.2s ease",
                cursor: "pointer",
              }}
            >
              <ListItemAvatar>
                <Badge
                  color="error"
                  variant="dot"
                  invisible={unreadCount === 0}
                  anchorOrigin={{ vertical: "top", horizontal: "right" }}
                >
                  <Avatar
                    sx={{
                      bgcolor: chat.is_group_chat
                        ? "secondary.main"
                        : "primary.main",
                      width: 50,
                      height: 50,
                      fontSize: "1.2rem",
                      fontWeight: 600,
                    }}
                  >
                    {chat.is_group_chat ? <GroupIcon /> : getAvatarText(chat)}
                  </Avatar>
                </Badge>
              </ListItemAvatar>

              <ListItemText
                primary={
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      width: "100%",
                      mb: 0.5,
                    }}
                  >
                    <Typography
                      variant="subtitle1"
                      component="span"
                      noWrap
                      sx={{
                        fontWeight: unreadCount > 0 ? "bold" : "normal",
                        maxWidth: "65%",
                      }}
                    >
                      {getChatName(chat)}
                    </Typography>
                    <Typography
                      variant="caption"
                      component="span"
                      color="text.secondary"
                      sx={{ flexShrink: 0 }}
                    >
                      {formatTimestamp(chat)}
                    </Typography>
                  </Box>
                }
                secondary={
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      width: "100%",
                    }}
                  >
                    <Typography
                      variant="body2"
                      component="span"
                      color="text.secondary"
                      noWrap
                      sx={{
                        fontWeight: unreadCount > 0 ? "500" : "normal",
                        maxWidth: "75%",
                        opacity: unreadCount > 0 ? 1 : 0.7,
                      }}
                    >
                      {getLastMessageText(chat)}
                    </Typography>
                    {unreadCount > 0 && (
                      <Chip
                        label={unreadCount > 99 ? "99+" : unreadCount}
                        size="small"
                        color="error"
                        sx={{
                          height: 20,
                          fontSize: "0.7rem",
                          "& .MuiChip-label": { px: 1 },
                        }}
                      />
                    )}
                  </Box>
                }
                sx={{ overflow: "hidden", margin: 0 }}
              />
            </ListItem>
          );
        })}
      </List>
    </Card>
  );
};

export default Home;
