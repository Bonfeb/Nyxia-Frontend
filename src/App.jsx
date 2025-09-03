import React, { useState, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import {
  Box,
  LinearProgress,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { Chat } from "@mui/icons-material";
import Login from "./components/Login";
import Register from "./components/Register";
import MainLayout from "./pages/MainLayout";
import api from "./utils/Config";

function App() {
  const [chats, setChats] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [tabValue, setTabValue] = useState(0);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [authLoading, setAuthLoading] = useState(true);

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("lg"));

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const token = localStorage.getItem("authToken");
      if (token) {
        const response = await api.get("/api/auth/user/", {
          headers: { Authorization: `Token ${token}` },
        });

        if (response.data) {
          setUser(response.data);
          fetchChats(response.data);
        } else {
          localStorage.removeItem("authToken");
        }
      }
    } catch (error) {
      console.error("Auth check failed:", error);
      localStorage.removeItem("authToken");
    } finally {
      setAuthLoading(false);
    }
  };

  const fetchChats = async (currentUser) => {
    try {
      setLoading(true);
      setError("");
      const token = localStorage.getItem("authToken");
      const response = await api.get("/chats/", {
        headers: { Authorization: `Token ${token}` },
      });

      if (response.data && Array.isArray(response.data)) {
        const processedChats = response.data.map((chat) => {
          if (
            chat.chat_type === "direct" &&
            chat.participants &&
            Array.isArray(chat.participants)
          ) {
            const otherParticipant = chat.participants.find(
              (participant) => participant.id !== currentUser?.id
            );
            return {
              ...chat,
              other_participant: otherParticipant,
            };
          }
          return chat;
        });
        setChats(processedChats);
      } else {
        setChats([]);
      }
    } catch (error) {
      console.error("Error fetching chats:", error);
      setError("Failed to load chats. Please try again.");
      setChats([]);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (userData) => {
    try {
      setUser(userData);
      localStorage.setItem("authToken", userData.token);
      await fetchChats(userData);
    } catch (error) {
      console.error("Login error:", error);
      setError("Failed to initialize chat. Please refresh the page.");
    }
  };

  const handleRegister = async (userData) => {
    handleLogin(userData);
  };

  const handleLogout = () => {
    setUser(null);
    setChats([]);
    setActiveChat(null);
    localStorage.removeItem("authToken");
  };

  const handleUserSelect = async (selectedUser) => {
    try {
      setError("");
      const token = localStorage.getItem("authToken");

      const existingChat = chats.find((chat) => {
        if (chat.is_group_chat === false) {
          return (
            (chat.user1?.id === selectedUser.id ||
              chat.user2?.id === selectedUser.id) &&
            (chat.user1?.id === user.id || chat.user2?.id === user.id)
          );
        }
        return false;
      });

      if (existingChat) {
        setActiveChat(existingChat);
        setTabValue(1);
        return;
      }

      const response = await api.post(
        "/chats/",
        { user_id: selectedUser.id },
        { headers: { Authorization: `Token ${token}` } }
      );

      const newChat = response.data;
      newChat.other_participant = selectedUser;
      newChat.is_group_chat = false;

      setChats((prev) => [...prev, newChat]);
      setActiveChat(newChat);
      setTabValue(1);
    } catch (error) {
      console.error("Error creating chat:", error);
      setError("Failed to create chat. Please try again.");
    }
  };

  if (authLoading) {
    return (
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          color: "white",
          p: 2,
        }}
      >
        <Box
          sx={{
            width: { xs: 60, sm: 80 },
            height: { xs: 60, sm: 80 },
            borderRadius: "50%",
            bgcolor: "rgba(255,255,255,0.1)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            mb: 3,
            backdropFilter: "blur(10px)",
          }}
        >
          <Chat sx={{ fontSize: { xs: 30, sm: 40 } }} />
        </Box>
        <Typography
          variant={isMobile ? "h6" : "h5"}
          sx={{ mb: 2, fontWeight: 600, textAlign: "center" }}
        >
          Nyxia Chat
        </Typography>
        <Typography
          variant="body1"
          sx={{
            mb: 3,
            opacity: 0.8,
            textAlign: "center",
            fontSize: { xs: "0.875rem", sm: "1rem" },
          }}
        >
          Checking authentication...
        </Typography>
        <LinearProgress
          sx={{
            width: { xs: 150, sm: 200 },
            borderRadius: 2,
            bgcolor: "rgba(255,255,255,0.2)",
            "& .MuiLinearProgress-bar": {
              bgcolor: "white",
            },
          }}
        />
      </Box>
    );
  }

  return (
    <Router>
      <Routes>
        <Route
          path="/login"
          element={
            user ? <Navigate to="/" replace /> : <Login onLogin={handleLogin} />
          }
        />
        <Route
          path="/register"
          element={
            user ? (
              <Navigate to="/" replace />
            ) : (
              <Register onRegister={handleRegister} />
            )
          }
        />
        <Route
          path="/"
          element={
            user ? (
              <MainLayout
                user={user}
                chats={chats}
                activeChat={activeChat}
                tabValue={tabValue}
                loading={loading}
                error={error}
                onUserSelect={handleUserSelect}
                onTabChange={(e, newValue) => setTabValue(newValue)}
                onChatSelect={setActiveChat}
                onLogout={handleLogout}
                onCreateGroupChat={() => {}}
              />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
      </Routes>
    </Router>
  );
}

export default App;
