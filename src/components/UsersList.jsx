import React, { useState, useEffect } from "react";
import {
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Avatar,
  Typography,
  TextField,
  Box,
  CircularProgress,
  Alert,
  Checkbox,
  ListItemButton,
} from "@mui/material";
import api from "../utils/Config";

const UserList = ({
  onUserSelect,
  showCheckboxes = false,
  selectedUsers = [],
}) => {
  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await api.get("/users/");

      if (response.data && Array.isArray(response.data)) {
        // Filter out current user (you might need to pass currentUser as prop)
        const filteredUsers = response.data.filter((user) => user.id !== 1); // Replace with actual current user ID
        setUsers(filteredUsers);
      } else {
        console.warn("Unexpected API response format:", response.data);
        setUsers([]);
      }
    } catch (error) {
      console.error("Error fetching users:", error);
      setError("Failed to load users. Please try again.");
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = Array.isArray(users)
    ? users.filter((user) =>
        user.username.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : [];

  const isUserSelected = (user) => {
    return selectedUsers.some((selected) => selected.id === user.id);
  };

  if (loading) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        height="200px"
      >
        <CircularProgress />
      </Box>
    );
  }

  return (
    <div>
      <TextField
        fullWidth
        variant="outlined"
        placeholder="Search users..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        style={{ marginBottom: "16px", padding: "0 16px" }}
      />

      {error && (
        <Alert
          severity="error"
          sx={{ mx: 2, mb: 2 }}
          onClose={() => setError("")}
        >
          {error}
        </Alert>
      )}

      {filteredUsers.length === 0 && !loading ? (
        <Box sx={{ p: 2, textAlign: "center" }}>
          <Typography variant="body2" color="textSecondary">
            {searchTerm ? "No users found" : "No users available"}
          </Typography>
        </Box>
      ) : (
        <List>
          {filteredUsers.map((user) => (
            <ListItem
              key={user.id}
              disablePadding
              secondaryAction={
                showCheckboxes && (
                  <Checkbox
                    edge="end"
                    checked={isUserSelected(user)}
                    onChange={() => onUserSelect(user)}
                  />
                )
              }
            >
              <ListItemButton
                onClick={() => !showCheckboxes && onUserSelect(user)}
                sx={{ "&:hover": { backgroundColor: "action.hover" } }}
              >
                <ListItemAvatar>
                  <Avatar sx={{ bgcolor: "primary.main" }}>
                    {user.username.charAt(0).toUpperCase()}
                  </Avatar>
                </ListItemAvatar>
                <ListItemText primary={user.username} secondary={user.email} />
              </ListItemButton>
            </ListItem>
          ))}
        </List>
      )}
    </div>
  );
};

export default UserList;
