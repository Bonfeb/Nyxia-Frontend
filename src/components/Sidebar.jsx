import React, { useState } from "react";
import {
  Drawer,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Avatar,
  Typography,
  TextField,
  IconButton,
  Badge,
  Box,
  Divider,
  CircularProgress,
} from "@mui/material";
import {
  Search as SearchIcon,
  Group as GroupIcon,
  Person as PersonIcon,
  Add as AddIcon,
} from "@mui/icons-material";

const Sidebar = ({
  chats = [],
  user,
  onSelectChat,
  onCreateGroup,
  loading = false,
}) => {
  const [searchTerm, setSearchTerm] = useState("");

  // Safe filtering with fallbacks
  const filteredChats = Array.isArray(chats)
    ? chats.filter(
        (chat) =>
          (chat?.name || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
          (chat?.last_message &&
            (chat.last_message.content || "")
              .toLowerCase()
              .includes(searchTerm.toLowerCase()))
      )
    : [];

  const formatTime = (timestamp) => {
    if (!timestamp) return "";
    try {
      const date = new Date(timestamp);
      const now = new Date();
      const isToday = date.toDateString() === now.toDateString();

      if (isToday) {
        return date.toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        });
      } else {
        return date.toLocaleDateString([], { month: "short", day: "numeric" });
      }
    } catch (error) {
      return "";
    }
  };

  // Safe user data access
  const username = user?.username || "User";
  const userInitial = username.charAt(0).toUpperCase();

  if (loading) {
    return (
      <Drawer
        variant="permanent"
        sx={{
          width: 340,
          flexShrink: 0,
          "& .MuiDrawer-paper": {
            width: 340,
            boxSizing: "border-box",
            borderRight: "1px solid",
            borderColor: "divider",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          },
        }}
      >
        <CircularProgress />
      </Drawer>
    );
  }

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: 340,
        flexShrink: 0,
        "& .MuiDrawer-paper": {
          width: 340,
          boxSizing: "border-box",
          borderRight: "1px solid",
          borderColor: "divider",
        },
      }}
    >
      <Box sx={{ p: 2, display: "flex", alignItems: "center" }}>
        <Avatar sx={{ mr: 2 }}>{userInitial}</Avatar>
        <Typography variant="h6" noWrap>
          {username}
        </Typography>
      </Box>

      <Box sx={{ px: 2, pb: 1 }}>
        <TextField
          fullWidth
          size="small"
          placeholder="Search chats"
          InputProps={{
            startAdornment: (
              <SearchIcon sx={{ color: "text.secondary", mr: 1 }} />
            ),
          }}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </Box>

      <Box
        sx={{
          px: 2,
          pb: 1,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Typography variant="body2" color="text.secondary">
          Conversations
        </Typography>
        <IconButton size="small" onClick={onCreateGroup}>
          <AddIcon />
        </IconButton>
      </Box>

      <Divider />

      <List sx={{ overflow: "auto" }}>
        {filteredChats.length === 0 ? (
          <Box sx={{ p: 2, textAlign: "center" }}>
            <Typography variant="body2" color="text.secondary">
              {searchTerm ? "No chats found" : "No conversations yet"}
            </Typography>
          </Box>
        ) : (
          filteredChats.map((chat) => (
            <ListItem
              button
              key={chat.id}
              onClick={() => onSelectChat && onSelectChat(chat)}
              sx={{
                "&:hover": {
                  backgroundColor: "action.hover",
                },
              }}
            >
              <ListItemAvatar>
                <Badge
                  color="primary"
                  badgeContent={chat.unread_count > 0 ? chat.unread_count : 0}
                  overlap="circular"
                >
                  <Avatar
                    sx={{
                      bgcolor:
                        chat.chat_type === "group"
                          ? "primary.main"
                          : "secondary.main",
                    }}
                  >
                    {chat.chat_type === "group" ? (
                      <GroupIcon />
                    ) : (
                      <PersonIcon />
                    )}
                  </Avatar>
                </Badge>
              </ListItemAvatar>

              <ListItemText
                primary={chat.name || "Unnamed Chat"}
                secondary={
                  chat.last_message ? (
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      noWrap
                      sx={{
                        fontWeight: chat.unread_count > 0 ? "bold" : "normal",
                        color:
                          chat.unread_count > 0
                            ? "text.primary"
                            : "text.secondary",
                      }}
                    >
                      {chat.last_message.sender?.username || "Unknown"}:{" "}
                      {chat.last_message.content || "No content"}
                    </Typography>
                  ) : (
                    "No messages yet"
                  )
                }
              />

              {chat.last_message && (
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ ml: 1 }}
                >
                  {formatTime(chat.last_message.timestamp)}
                </Typography>
              )}
            </ListItem>
          ))
        )}
      </List>
    </Drawer>
  );
};

export default Sidebar;
