
import {
  AppBar,
  Toolbar,
  Box,
  Typography,
  TextField,
  InputAdornment,
  IconButton,
  Avatar,
  Badge,
  Tooltip,
} from "@mui/material";

import {
  SearchRounded,
  NotificationsNoneRounded,
  LightModeRounded,
  DarkModeRounded,
} from "@mui/icons-material";

import { useThemeMode } from "../../../theme/ThemeContext";
import { useAuth } from "../../../context/AuthContext";

export default function Navbar() {
  const { mode, toggleTheme } = useThemeMode();
  const { user } = useAuth();

  const displayName = user?.name?.trim() || "User";
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <AppBar
      position="static"
      elevation={0}
      sx={{
        bgcolor: "background.paper",
        color: "text.primary",
        borderBottom: 1,
        borderColor: "divider",
      }}
    >
      <Toolbar
        sx={{
          minHeight: "68px !important",
          display: "flex",
          justifyContent: "space-between",
          px: { xs: 2, md: 3 },
          gap: 2,
        }}
      >
        {/* Search */}
        <TextField
          placeholder="Search anything..."
          size="small"
          sx={{
            width: { xs: "100%", sm: 300, md: 340 },
            maxWidth: 340,
            "& .MuiOutlinedInput-root": {
              bgcolor: "action.hover",
              fontSize: 13,
            },
          }}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchRounded
                    sx={{ color: "text.secondary", fontSize: 20 }}
                  />
                </InputAdornment>
              ),
            },
          }}
        />

        {/* Right section */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: { xs: 0.5, sm: 1.5 },
          }}
        >
          {/* Theme toggle */}
          <Tooltip title={mode === "light" ? "Dark mode" : "Light mode"}>
            <IconButton onClick={toggleTheme} color="inherit">
              {mode === "light" ? (
                <DarkModeRounded fontSize="small" />
              ) : (
                <LightModeRounded fontSize="small" />
              )}
            </IconButton>
          </Tooltip>

          {/* Notifications */}
          <Tooltip title="Notifications">
            <IconButton color="inherit">
              <Badge badgeContent={3} color="error">
                <NotificationsNoneRounded />
              </Badge>
            </IconButton>
          </Tooltip>

          {/* User profile */}
          <Box
            sx={{
              display: { xs: "none", sm: "flex" },
              alignItems: "center",
              gap: 1.2,
              ml: 1,
              pl: 2,
              borderLeft: 1,
              borderColor: "divider",
            }}
          >
            <Avatar
              sx={{
                bgcolor: "primary.main",
                width: 34,
                height: 34,
                fontSize: 14,
                fontWeight: 700,
              }}
            >
              {initial}
            </Avatar>

            <Box>
              <Typography
                sx={{
                  fontSize: 13,
                  fontWeight: 650,
                }}
              >
                {displayName}
              </Typography>

              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ fontSize: 11 }}
              >
                {user?.email || "User"}
              </Typography>
            </Box>
          </Box>
        </Box>
      </Toolbar>
    </AppBar>
  );
}
