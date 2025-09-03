import React, { useState, useEffect } from "react";
import {
  Box,
  LinearProgress,
  Typography,
  Card,
  Avatar,
  Snackbar,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Chip,
  IconButton,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { GroupAdd, Chat, Close } from "@mui/icons-material";
import AppHeader from "../components/AppHeader";
import Sidebar from "../components/Sidebar";
import ChatArea from "../pages/ChatWindow";
import UserList from "../components/UsersList";
import api from "../utils/Config";

const MainLayout = ({
  user,
  chats,
  activeChat,
  tabValue,
  loading,
  error,
  onUserSelect,
  onTabChange,
  onChatSelect,
  onLogout,
  onCreateGroupChat,
  fetchChats, // Add this prop to refresh chats after actions
  setError, // Add this prop to handle errors
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("lg"));
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [groupChatDialogOpen, setGroupChatDialogOpen] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [groupName, setGroupName] = useState("");

  useEffect(() => {
    if (error) {
      setSnackbarOpen(true);
    }
  }, [error]);

  const handleMenuToggle = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const handleChatSelect = (chat) => {
    onChatSelect(chat);
    if (isMobile) {
      setSidebarOpen(false);
    }
  };

  const handleGroupUserSelect = (user) => {
    if (selectedUsers.some((u) => u.id === user.id)) {
      setSelectedUsers((prev) => prev.filter((u) => u.id !== user.id));
    } else {
      setSelectedUsers((prev) => [...prev, user]);
    }
  };

  const handleCreateGroupChat = () => {
    setGroupChatDialogOpen(true);
  };

  // Method to create a group chat
  const createGroupChat = async () => {
    try {
      if (selectedUsers.length < 2) {
        setError("Please select at least 2 users for group chat");
        return;
      }

      const token = localStorage.getItem("authToken");
      const participantIds = selectedUsers.map((u) => u.id);

      const response = await api.post(
        "/group-chats/",
        {
          participants: participantIds,
          name:
            groupName ||
            `Group with ${selectedUsers.map((u) => u.username).join(", ")}`,
        },
        { headers: { Authorization: `Token ${token}` } }
      );

      const newGroupChat = response.data;

      // Call the fetchChats prop to refresh the chat list
      if (fetchChats) {
        await fetchChats(user);
      }

      // Select the newly created group chat
      if (onChatSelect) {
        onChatSelect(newGroupChat);
      }

      // Switch to chats tab
      if (onTabChange) {
        onTabChange(null, 1);
      }

      setGroupChatDialogOpen(false);
      setSelectedUsers([]);
      setGroupName("");
    } catch (error) {
      console.error("Error creating group chat:", error);
      setError("Failed to create group chat. Please try again.");
    }
  };

  // Method to handle user selection (create or select direct chat)
  const handleUserSelect = async (selectedUser) => {
    try {
      setError("");
      const token = localStorage.getItem("authToken");

      // Check if chat already exists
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
        if (onChatSelect) {
          onChatSelect(existingChat);
        }
        if (onTabChange) {
          onTabChange(null, 1);
        }
        return;
      }

      // Create new chat
      const response = await api.post(
        "/chats/",
        { user_id: selectedUser.id },
        { headers: { Authorization: `Token ${token}` } }
      );

      const newChat = response.data;
      newChat.other_participant = selectedUser;
      newChat.is_group_chat = false;

      // Refresh chats list
      if (fetchChats) {
        await fetchChats(user);
      }

      // Select the new chat
      if (onChatSelect) {
        onChatSelect(newChat);
      }

      // Switch to chats tab
      if (onTabChange) {
        onTabChange(null, 1);
      }
    } catch (error) {
      console.error("Error creating chat:", error);
      setError("Failed to create chat. Please try again.");
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <AppHeader
        user={user}
        onLogout={onLogout}
        onMenuToggle={handleMenuToggle}
        isMobile={isMobile}
      />

      <Box
        sx={{
          flex: 1,
          display: "flex",
          p: { xs: 1, sm: 2, md: 3 },
          gap: { xs: 1, sm: 2, md: 3 },
          minHeight: 0,
        }}
      >
        {/* Desktop Sidebar */}
        {!isMobile && (
          <Box sx={{ width: { lg: "35%", xl: "30%" }, minWidth: 320 }}>
            <Sidebar
              tabValue={tabValue}
              onTabChange={onTabChange}
              onCreateGroupChat={handleCreateGroupChat}
              onUserSelect={handleUserSelect} // Use the local method
              chats={chats}
              onChatSelect={handleChatSelect}
              activeChat={activeChat}
              loading={loading}
              isMobile={false}
            />
          </Box>
        )}

        {/* Chat Area */}
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <ChatArea activeChat={activeChat} user={user} isMobile={isMobile} />
        </Box>
      </Box>

      {/* Mobile Sidebar */}
      {isMobile && (
        <Sidebar
          tabValue={tabValue}
          onTabChange={onTabChange}
          onCreateGroupChat={handleCreateGroupChat}
          onUserSelect={handleUserSelect} // Use the local method
          chats={chats}
          onChatSelect={handleChatSelect}
          activeChat={activeChat}
          loading={loading}
          open={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          isMobile={true}
        />
      )}

      {/* Error Snackbar */}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={6000}
        onClose={() => setSnackbarOpen(false)}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert
          onClose={() => setSnackbarOpen(false)}
          severity="error"
          sx={{ borderRadius: "12px" }}
        >
          {error}
        </Alert>
      </Snackbar>

      {/* Group Chat Creation Dialog */}
      <Dialog
        open={groupChatDialogOpen}
        onClose={() => setGroupChatDialogOpen(false)}
        maxWidth="sm"
        fullWidth
        fullScreen={isMobile}
        PaperProps={{
          sx: {
            borderRadius: isMobile ? 0 : "16px",
            boxShadow: "0 24px 48px rgba(0,0,0,0.2)",
            maxHeight: isMobile ? "100vh" : "90vh",
          },
        }}
      >
        <DialogTitle
          sx={{
            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
            color: "white",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            p: { xs: 2, sm: 3 },
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <GroupAdd sx={{ fontSize: { xs: 20, sm: 24 } }} />
            <Typography
              variant={isMobile ? "subtitle1" : "h6"}
              sx={{ fontWeight: 600 }}
            >
              Create Group Chat
            </Typography>
          </Box>
          <IconButton
            color="inherit"
            onClick={() => setGroupChatDialogOpen(false)}
            size={isMobile ? "small" : "medium"}
            sx={{
              bgcolor: "rgba(255,255,255,0.1)",
              "&:hover": { bgcolor: "rgba(255,255,255,0.2)" },
            }}
          >
            <Close />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={{ p: { xs: 2, sm: 3 } }}>
          <TextField
            fullWidth
            label="Group Name"
            value={groupName}
            onChange={(e) => setGroupName(e.target.value)}
            margin="normal"
            placeholder="Enter group name (optional)"
            variant="outlined"
            size={isMobile ? "small" : "medium"}
            sx={{
              "& .MuiOutlinedInput-root": {
                borderRadius: "12px",
                transition: "all 0.3s ease",
                "&:hover": {
                  transform: "translateY(-1px)",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                },
                "&.Mui-focused": {
                  transform: "translateY(-1px)",
                  boxShadow: "0 4px 20px rgba(102, 126, 234, 0.2)",
                },
              },
            }}
          />

          <Typography
            variant="subtitle1"
            sx={{
              mt: 3,
              mb: 2,
              fontWeight: 600,
              color: "primary.main",
              fontSize: { xs: "0.9rem", sm: "1rem" },
            }}
          >
            Select users for the group:
          </Typography>

          <Card
            sx={{
              maxHeight: { xs: 200, sm: 300 },
              overflow: "auto",
              borderRadius: "12px",
              border: "1px solid #e0e0e0",
            }}
          >
            <UserList
              onUserSelect={handleGroupUserSelect}
              showCheckboxes={true}
              selectedUsers={selectedUsers}
            />
          </Card>

          {selectedUsers.length > 0 && (
            <Card
              sx={{
                mt: 2,
                p: { xs: 1.5, sm: 2 },
                borderRadius: "12px",
                bgcolor: "#f8f9fa",
              }}
            >
              <Typography
                variant="body2"
                sx={{
                  mb: 1,
                  fontWeight: 600,
                  color: "text.secondary",
                  fontSize: { xs: "0.75rem", sm: "0.875rem" },
                }}
              >
                Selected users ({selectedUsers.length}):
              </Typography>
              <Box
                sx={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 1,
                }}
              >
                {selectedUsers.map((user) => (
                  <Chip
                    key={user.id}
                    avatar={
                      <Avatar sx={{ bgcolor: "primary.main" }}>
                        {user.username.charAt(0)}
                      </Avatar>
                    }
                    label={user.username}
                    onDelete={() => handleGroupUserSelect(user)}
                    size={isMobile ? "small" : "medium"}
                    sx={{
                      borderRadius: "20px",
                      fontSize: { xs: "0.75rem", sm: "0.875rem" },
                      "& .MuiChip-deleteIcon": {
                        color: "error.main",
                        fontSize: { xs: 16, sm: 18 },
                      },
                    }}
                  />
                ))}
              </Box>
            </Card>
          )}
        </DialogContent>

        <DialogActions sx={{ p: { xs: 2, sm: 3 }, gap: { xs: 1, sm: 2 } }}>
          <Button
            onClick={() => setGroupChatDialogOpen(false)}
            variant="outlined"
            size={isMobile ? "small" : "medium"}
            sx={{
              borderRadius: "25px",
              textTransform: "none",
              fontWeight: 600,
              px: { xs: 2, sm: 3 },
              fontSize: { xs: "0.8rem", sm: "0.875rem" },
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={createGroupChat} // Use the local method
            variant="contained"
            disabled={selectedUsers.length < 2}
            size={isMobile ? "small" : "medium"}
            sx={{
              borderRadius: "25px",
              textTransform: "none",
              fontWeight: 600,
              px: { xs: 2, sm: 3 },
              fontSize: { xs: "0.8rem", sm: "0.875rem" },
              background: "linear-gradient(45deg, #667eea 30%, #764ba2 90%)",
              boxShadow: "0 4px 15px rgba(102, 126, 234, 0.3)",
              "&:hover": {
                transform: "translateY(-2px)",
                boxShadow: "0 6px 20px rgba(102, 126, 234, 0.4)",
              },
              "&:disabled": {
                background: "#ccc",
                color: "#666",
              },
            }}
          >
            Create Group ({selectedUsers.length})
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default MainLayout;
