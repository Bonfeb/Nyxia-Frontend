import React, { useState, useEffect } from "react";
import {
  Drawer,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Avatar,
  Typography,
  Box,
  Divider,
  Menu,
  MenuItem,
  IconButton,
  ListItemIcon,
  CircularProgress,
  Badge,
} from "@mui/material";
import {
  Person as PersonIcon,
  Logout as LogoutIcon,
  ExpandMore as ExpandMoreIcon,
} from "@mui/icons-material";
import api from "../utils/Config";

const Sidebar = ({
  open,
  onClose,
  user,
  onUserSelect,
  onLogout,
  onShowProfile,
}) => {
  const [anchorEl, setAnchorEl] = useState(null);
  const menuOpen = Boolean(anchorEl);

  const [userList, setUserList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("token");

        const response = await api.get("/users/", {
          headers: {
            Authorization: `Token ${token}`,
          },
        });

        const usersData = response.data;
        console.log("Fetched users:", usersData);
        setUserList(usersData);
      } catch (err) {
        setError(err.message);
        console.error("Error fetching users:", err);
      } finally {
        setLoading(false);
      }
    };

    if (open && user) {
      fetchUsers();
    } else {
      setUserList([]);
      setError(null);
    }
  }, [open, user]);

  const handleMenuClick = (event) => setAnchorEl(event.currentTarget);
  const handleMenuClose = () => setAnchorEl(null);
  const handleProfileClick = () => {
    handleMenuClose();
    onShowProfile();
  };
  const handleLogout = () => {
    handleMenuClose();
    onLogout();
  };

  const username = user?.username || "User";
  const userInitial = username.charAt(0).toUpperCase();

  return (
    <Drawer
      anchor="left"
      open={open}
      onClose={onClose}
      sx={{
        "& .MuiDrawer-paper": {
          width: 300,
          boxSizing: "border-box",
          background: "linear-gradient(180deg, #4e4141ff 0%, #5a4949ff 100%)",
          color: "#4CAF50",
        },
      }}
    >
      {/* User Avatar Section */}
      <Box sx={{ p: 2 }}>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            cursor: "pointer",
            p: 1,
            borderRadius: "12px",
            "&:hover": {
              backgroundColor: "rgba(76, 175, 80, 0.1)",
            },
          }}
          onClick={handleMenuClick}
        >
          <Avatar
            sx={{
              mr: 2,
              bgcolor: "#4CAF50",
              width: 48,
              height: 48,
              fontSize: "1.2rem",
              fontWeight: 600,
            }}
          >
            {userInitial}
          </Avatar>
          <Box sx={{ flex: 1 }}>
            <Typography
              variant="h6"
              noWrap
              sx={{ fontWeight: 600, color: "#4CAF50" }}
            >
              {username}
            </Typography>
            <Typography variant="body2" color="#8BC34A" noWrap>
              Click to manage account
            </Typography>
          </Box>
          <IconButton size="small">
            <ExpandMoreIcon />
          </IconButton>
        </Box>

        {/* User Menu */}
        <Menu
          anchorEl={anchorEl}
          open={menuOpen}
          onClose={handleMenuClose}
          PaperProps={{
            sx: {
              width: 250,
              borderRadius: "12px",
              boxShadow: "0 8px 32px rgba(0,0,0,0.1)",
            },
          }}
          anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
          transformOrigin={{ vertical: "top", horizontal: "left" }}
        >
          <MenuItem onClick={handleProfileClick}>
            <ListItemIcon>
              <PersonIcon />
            </ListItemIcon>
            <Typography variant="body1">Profile</Typography>
          </MenuItem>
          <MenuItem onClick={handleLogout} sx={{ color: "error.main" }}>
            <ListItemIcon>
              <LogoutIcon sx={{ color: "error.main" }} />
            </ListItemIcon>
            <Typography variant="body1" color="error.main">
              Logout
            </Typography>
          </MenuItem>
        </Menu>
      </Box>

      <Divider sx={{ bgcolor: "#4CAF50", opacity: 0.3 }} />

      {/* Users List */}
      <Box sx={{ px: 2, py: 1 }}>
        <Typography
          variant="subtitle1"
          sx={{ fontWeight: 600, color: "text.secondary" }}
        >
          Online Users ({userList.filter((u) => u.online).length})
        </Typography>
      </Box>

      <List sx={{ overflow: "auto", px: 1 }}>
        {loading ? (
          <Box sx={{ p: 2, textAlign: "center" }}>
            <CircularProgress size={24} />
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              Loading users...
            </Typography>
          </Box>
        ) : error ? (
          <Box sx={{ p: 2, textAlign: "center" }}>
            <Typography variant="body2" color="error">
              Error loading users
            </Typography>
          </Box>
        ) : userList.length === 0 ? (
          <Box sx={{ p: 2, textAlign: "center" }}>
            <Typography variant="body2" color="text.secondary">
              No users available
            </Typography>
          </Box>
        ) : (
          userList.map((sidebarUser) => (
            <ListItem
              button
              key={sidebarUser.id}
              onClick={() => onUserSelect(sidebarUser)}
              sx={{
                borderRadius: "12px",
                mb: 0.5,
                "&:hover": {
                  backgroundColor: "primary.light",
                  transform: "translateX(4px)",
                },
                transition: "all 0.2s ease",
              }}
            >
              <ListItemAvatar>
                <Badge
                  color="success"
                  overlap="circular"
                  variant="dot"
                  invisible={!sidebarUser.online}
                  anchorOrigin={{
                    vertical: "bottom",
                    horizontal: "right",
                  }}
                >
                  <Avatar
                    sx={{
                      bgcolor: "secondary.main",
                      width: 40,
                      height: 40,
                    }}
                  >
                    {sidebarUser.username.charAt(0).toUpperCase()}
                  </Avatar>
                </Badge>
              </ListItemAvatar>
              <ListItemText
                primary={sidebarUser.username}
                secondary={sidebarUser.email || ""}
                primaryTypographyProps={{ fontWeight: 500 }}
              />
            </ListItem>
          ))
        )}
      </List>
    </Drawer>
  );
};

export default Sidebar;
