import React from "react";
import {
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Avatar,
  Badge,
  Box,
} from "@mui/material";
import { Menu as MenuIcon, Logout } from "@mui/icons-material";

const AppHeader = ({ user, onLogout, onMenuToggle, isMobile }) => {
  return (
    <AppBar
      position="static"
      sx={{
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
        zIndex: (theme) => theme.zIndex.drawer + 1,
      }}
    >
      <Toolbar sx={{ justifyContent: "space-between", minHeight: 64 }}>
        <Box sx={{ display: "flex", alignItems: "center" }}>
          {isMobile && (
            <IconButton
              edge="start"
              color="inherit"
              onClick={onMenuToggle}
              sx={{ mr: 2 }}
            >
              <MenuIcon />
            </IconButton>
          )}
          <Typography
            variant={isMobile ? "h6" : "h5"}
            sx={{
              fontWeight: 700,
              background: "linear-gradient(45deg, #fff 30%, #f0f0f0 90%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              letterSpacing: "1px",
            }}
          >
            💬 Nyxia
          </Typography>
        </Box>

        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Badge
            badgeContent="●"
            color="success"
            sx={{
              "& .MuiBadge-badge": {
                fontSize: "0.6rem",
                height: "12px",
                minWidth: "12px",
              },
            }}
          >
            <Avatar
              sx={{
                bgcolor: "rgba(255,255,255,0.2)",
                border: "2px solid rgba(255,255,255,0.3)",
                width: { xs: 32, sm: 40 },
                height: { xs: 32, sm: 40 },
                fontSize: { xs: "0.9rem", sm: "1.1rem" },
                fontWeight: 600,
              }}
            >
              {user.username?.charAt(0).toUpperCase()}
            </Avatar>
          </Badge>

          {!isMobile && (
            <Typography
              variant="body1"
              sx={{
                color: "rgba(255,255,255,0.9)",
                ml: 1,
              }}
            >
              {user.username}
            </Typography>
          )}

          <IconButton
            color="inherit"
            onClick={onLogout}
            size={isMobile ? "small" : "medium"}
            sx={{
              bgcolor: "rgba(255,255,255,0.1)",
              "&:hover": { bgcolor: "rgba(255,255,255,0.2)" },
              ml: 1,
            }}
          >
            <Logout />
          </IconButton>
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default AppHeader;
