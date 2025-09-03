import React, { useState, useEffect } from "react";
import {
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Avatar,
  Typography,
  Badge,
  Box,
} from "@mui/material";

const ChatList = ({ chats, onChatSelect, activeChat }) => {
  const [sortedChats, setSortedChats] = useState([]);

  // Sort chats by last message timestamp (most recent first)
  useEffect(() => {
    if (!chats || !Array.isArray(chats)) {
      setSortedChats([]);
      return;
    }

    const sorted = [...chats].sort((a, b) => {
      // Get timestamp from last message or use created_at as fallback
      const timeA = a.last_message?.timestamp || a.updated_at || a.created_at;
      const timeB = b.last_message?.timestamp || b.updated_at || b.created_at;

      if (!timeA && !timeB) return 0;
      if (!timeA) return 1; // Move to end
      if (!timeB) return -1; // Move to start

      // Convert to Date objects for comparison
      const dateA = new Date(timeA);
      const dateB = new Date(timeB);

      // Sort descending (newest first)
      return dateB.getTime() - dateA.getTime();
    });

    setSortedChats(sorted);
  }, [chats]);

  // Safe function to get chat display name
  const getChatName = (chat) => {
    if (chat.is_group_chat) {
      return chat.name || "Group Chat";
    }

    // For direct chats, try different possible field names
    if (chat.other_user) {
      return chat.other_user.username || chat.other_user;
    }
    if (chat.other_member) {
      return chat.other_member.username || chat.other_member;
    }
    if (chat.other_participant) {
      return chat.other_participant.username || chat.other_participant;
    }

    // Fallback: try to get from participants array
    if (chat.participants && Array.isArray(chat.participants)) {
      const otherUser = chat.participants.find(
        (p) => p.id !== chat.current_user_id
      );
      if (otherUser) {
        return otherUser.username;
      }
    }

    return "Unknown User";
  };

  // Safe function to get avatar text
  const getAvatarText = (chat) => {
    const name = getChatName(chat);
    return name.charAt(0).toUpperCase();
  };

  // Safe function to get last message text
  const getLastMessageText = (chat) => {
    if (!chat.last_message) return "No messages yet";

    const senderName = chat.last_message.sender?.username || "Unknown";
    const messageContent =
      chat.last_message.content ||
      (chat.last_message.encrypted_content ? "[Encrypted message]" : "");

    // For group chats, show sender name, for direct chats just show message
    if (chat.is_group_chat && senderName !== "Unknown") {
      return `${senderName}: ${messageContent}`;
    }

    return messageContent || "No messages yet";
  };

  // Safe function to get unread count
  const getUnreadCount = (chat) => {
    return chat.unread_count || chat.unread_messages_count || 0;
  };

  // Format timestamp for display
  const formatTimestamp = (chat) => {
    const timestamp =
      chat.last_message?.timestamp || chat.updated_at || chat.created_at;

    if (!timestamp) return "";

    const messageDate = new Date(timestamp);
    const now = new Date();
    const diffTime = Math.abs(now - messageDate);
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      // Today - show time
      return messageDate.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
    } else if (diffDays === 1) {
      return "Yesterday";
    } else if (diffDays < 7) {
      // Within a week - show day name
      return messageDate.toLocaleDateString([], { weekday: "short" });
    } else {
      // Older than a week - show date
      return messageDate.toLocaleDateString([], {
        month: "short",
        day: "numeric",
      });
    }
  };

  // Handle chat selection with proper state management
  const handleChatClick = (selectedChat) => {
    if (onChatSelect && typeof onChatSelect === "function") {
      onChatSelect(selectedChat);
    }
  };

  if (!sortedChats || sortedChats.length === 0) {
    return (
      <Box sx={{ p: 2, textAlign: "center" }}>
        <Typography variant="body2" color="textSecondary">
          No conversations yet
        </Typography>
      </Box>
    );
  }

  return (
    <List sx={{ overflow: "auto", p: 0 }}>
      {sortedChats.map((chat) => {
        const isActive = activeChat && activeChat.id === chat.id;
        const unreadCount = getUnreadCount(chat);

        return (
          <ListItem
            button
            key={chat.id}
            selected={isActive}
            onClick={() => handleChatClick(chat)}
            sx={{
              "&.Mui-selected": {
                backgroundColor: "primary.light",
                "&:hover": {
                  backgroundColor: "primary.light",
                },
              },
              "&:hover": {
                backgroundColor: isActive ? "primary.light" : "action.hover",
              },
              borderBottom: 1,
              borderColor: "divider",
              py: 1.5,
              cursor: "pointer",
            }}
          >
            <ListItemAvatar>
              <Badge
                color="error"
                variant="dot"
                invisible={unreadCount === 0}
                anchorOrigin={{
                  vertical: "top",
                  horizontal: "right",
                }}
              >
                <Avatar
                  sx={{
                    bgcolor: isActive ? "primary.dark" : "primary.main",
                    width: 40,
                    height: 40,
                  }}
                >
                  {getAvatarText(chat)}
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
                  }}
                >
                  <Typography
                    variant="subtitle1"
                    noWrap
                    sx={{
                      fontWeight: unreadCount > 0 ? "bold" : "normal",
                      maxWidth: "65%",
                      color: isActive ? "primary.dark" : "text.primary",
                    }}
                  >
                    {getChatName(chat)}
                  </Typography>
                  <Typography
                    variant="caption"
                    color="textSecondary"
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
                    mt: 0.5,
                  }}
                >
                  <Typography
                    variant="body2"
                    color="textSecondary"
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
                    <Badge
                      badgeContent={unreadCount > 99 ? "99+" : unreadCount}
                      color="error"
                      sx={{
                        ml: 1,
                        "& .MuiBadge-badge": {
                          fontSize: "0.75rem",
                          height: "18px",
                          minWidth: "18px",
                        },
                      }}
                    />
                  )}
                </Box>
              }
              sx={{
                overflow: "hidden",
                margin: 0,
              }}
            />
          </ListItem>
        );
      })}
    </List>
  );
};

export default ChatList;
