import React, { useEffect, useRef } from "react";
import {
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
  Typography,
  Box,
} from "@mui/material";
import { decryptMessage } from "./CryptoUtils";

const MessageList = ({ messages, currentUser, chatId }) => {
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <List
      sx={{
        width: "100%",
        bgcolor: "background.paper",
        overflow: "auto",
        flexGrow: 1,
        p: 0,
      }}
    >
      {messages.map((message) => {
        const isOwnMessage = message.sender.id === currentUser.id;
        const decryptedContent = decryptMessage(
          message.encrypted_content,
          chatId
        );

        return (
          <ListItem
            key={message.id}
            sx={{
              display: "flex",
              justifyContent: isOwnMessage ? "flex-end" : "flex-start",
              px: 2,
              py: 1,
            }}
          >
            <Box
              sx={{
                display: "flex",
                flexDirection: isOwnMessage ? "row-reverse" : "row",
                alignItems: "flex-end",
                maxWidth: "70%",
              }}
            >
              {!isOwnMessage && (
                <ListItemAvatar sx={{ minWidth: "auto", mr: 1, ml: 0 }}>
                  <Avatar sx={{ width: 32, height: 32 }}>
                    {message.sender.username.charAt(0).toUpperCase()}
                  </Avatar>
                </ListItemAvatar>
              )}

              <Box
                sx={{
                  bgcolor: isOwnMessage ? "primary.main" : "grey.100",
                  color: isOwnMessage ? "primary.contrastText" : "text.primary",
                  borderRadius: 2,
                  p: 1.5,
                  position: "relative",
                }}
              >
                {!isOwnMessage && (
                  <Typography
                    variant="caption"
                    sx={{ fontWeight: "bold", display: "block", mb: 0.5 }}
                  >
                    {message.sender.username}
                  </Typography>
                )}

                <ListItemText
                  primary={decryptedContent}
                  primaryTypographyProps={{
                    sx: {
                      wordBreak: "break-word",
                      lineHeight: 1.4,
                    },
                  }}
                />

                <Typography
                  variant="caption"
                  sx={{
                    display: "block",
                    textAlign: "right",
                    mt: 0.5,
                    opacity: 0.8,
                    color: isOwnMessage
                      ? "primary.contrastText"
                      : "text.secondary",
                  }}
                >
                  {formatTime(message.timestamp)}
                </Typography>
              </Box>
            </Box>
          </ListItem>
        );
      })}
      <div ref={messagesEndRef} />
    </List>
  );
};

export default MessageList;
