import React from "react";
import { Box, Typography, Card, Avatar } from "@mui/material";
import { Chat } from "@mui/icons-material";
import ChatWindow from "../pages/ChatWindow";

const ChatArea = ({ activeChat, user, isMobile }) => {
  if (!activeChat) {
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
        <Box sx={{ textAlign: "center", p: { xs: 2, sm: 4 } }}>
          <Box
            sx={{
              width: { xs: 80, sm: 120 },
              height: { xs: 80, sm: 120 },
              borderRadius: "50%",
              background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: { xs: "0 auto 16px", sm: "0 auto 24px" },
              boxShadow: "0 8px 32px rgba(102, 126, 234, 0.3)",
            }}
          >
            <Chat sx={{ fontSize: { xs: 32, sm: 48 }, color: "white" }} />
          </Box>

          <Typography
            variant={isMobile ? "h5" : "h4"}
            sx={{
              fontWeight: 700,
              background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              mb: 2,
            }}
          >
            Welcome to Nyxia
          </Typography>

          <Typography
            variant="body1"
            sx={{
              color: "text.secondary",
              maxWidth: { xs: 250, sm: 300 },
              mx: "auto",
              lineHeight: 1.6,
              fontSize: { xs: "0.875rem", sm: "1rem" },
            }}
          >
            Select a conversation to start chatting with end-to-end encryption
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
      <ChatWindow
        chat={activeChat}
        user={user}
        api={api}
        encryptMessage={(msg, chatId) => msg} // Placeholder
        decryptMessage={(msg, chatId) => msg} // Placeholder
        isMobile={isMobile}
      />
    </Card>
  );
};

export default ChatArea;
