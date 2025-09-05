import React, { useState, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { Box, CircularProgress } from "@mui/material";

import Header from "./components/Header";
import Sidebar from "./components/Sidebar";
import Home from "./pages/Home";
import GroupChat from "./pages/GroupChat";
import U2UChat from "./pages/U2UChat";
import Profile from "./components/Profile";
import Login from "./components/Login";
import Register from "./components/Register";
import api from "./utils/Config";

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [showProfile, setShowProfile] = useState(false);
  const [loading, setLoading] = useState(true); // Add loading state
  const [selectedChat, setSelectedChat] = useState(null);

  // Check for existing authentication on app load
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const token = localStorage.getItem("token"); // Use "token" not "authToken"

        if (!token) {
          setLoading(false);
          return;
        }

        // Verify token is still valid and get current user info
        const response = await api.get("/users/?me=true", {
          headers: {
            Authorization: `Token ${token}`,
          },
        });

        // If we get here, token is valid - set user
        setUser(response.data);
      } catch (error) {
        console.error("Auth check failed:", error);
        // Token is invalid, remove it
        localStorage.removeItem("token");
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  const handleMenuToggle = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const handleLogout = () => {
    setUser(null);
    setSelectedChat(null);
    localStorage.removeItem("token"); // Use "token" consistently
    setSidebarOpen(false);
  };

  const handleLogin = (userData) => {
    console.log("Login successful:", userData);
    setUser(userData);
    localStorage.setItem("token", userData.token); // Use "token" consistently
  };

  const handleUserSelect = (selectedUser) => {
    // Create a chat object for the selected user
    const chatData = {
      id: `direct_${selectedUser.id}`, // Create a consistent ID
      other_participant: selectedUser,
      other_user: selectedUser,
      is_group_chat: false,
    };
    setSelectedChat(chatData);
    setSidebarOpen(false); // Close sidebar on mobile
  };

  const handleChatSelect = (chat) => {
    setSelectedChat(chat);
  };

  const handleBackToHome = () => {
    setSelectedChat(null);
  };

  // Show loading spinner while checking authentication
  if (loading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
        }}
      >
        <CircularProgress size={60} />
      </Box>
    );
  }

  return (
    <Router>
      {user ? (
        <Box sx={{ display: "flex", flexDirection: "column", height: "100vh" }}>
          {/* Header */}
          <Header onMenuToggle={handleMenuToggle} user={user} />

          {/* Main Content */}
          <Box sx={{ display: "flex", flex: 1, overflow: "hidden" }}>
            {/* Sidebar */}
            <Sidebar
              open={sidebarOpen}
              onClose={() => setSidebarOpen(false)}
              user={user}
              onUserSelect={handleUserSelect}
              onLogout={handleLogout}
              onShowProfile={() => {
                setShowProfile(true);
                setSidebarOpen(false);
              }}
            />

            {/* Main Content Area */}
            <Box sx={{ flex: 1, display: "flex" }}>
              {selectedChat ? (
                selectedChat.is_group_chat ? (
                  <GroupChat
                    chat={selectedChat}
                    user={user}
                    onBack={handleBackToHome}
                    isMobile={window.innerWidth < 768}
                  />
                ) : (
                  <U2UChat
                    chat={selectedChat}
                    user={user}
                    onBack={handleBackToHome}
                    isMobile={window.innerWidth < 768}
                  />
                )
              ) : (
                <Home user={user} onChatSelect={handleChatSelect} />
              )}
            </Box>
          </Box>

          {/* Profile Modal */}
          {showProfile && (
            <Profile user={user} onClose={() => setShowProfile(false)} />
          )}
        </Box>
      ) : (
        <Routes>
          <Route path="/login" element={<Login onLogin={handleLogin} />} />
          <Route
            path="/register"
            element={<Register onLogin={handleLogin} />}
          />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      )}
    </Router>
  );
}

export default App;
