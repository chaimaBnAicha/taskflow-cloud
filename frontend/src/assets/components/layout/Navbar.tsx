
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
} from "@mui/material";

import {
  SearchRounded,
  NotificationsNoneRounded,
} from "@mui/icons-material";

export default function Navbar() {
  return (
    <AppBar
      position="static"
      elevation={0}
      sx={{
        backgroundColor: "#FFFFFF",
        color: "#101828",
        borderBottom: "1px solid #EAECF0",
      }}
    >
      <Toolbar
        sx={{
          minHeight: "80px !important",
          display: "flex",
          justifyContent: "space-between",
          px: 3,
        }}
      >
        {/* Search */}
        <TextField
          placeholder="Search tasks..."
          size="small"
          sx={{
            width: 320,
            "& .MuiOutlinedInput-root": {
              borderRadius: 2,
              backgroundColor: "#F9FAFB",
            },
          }}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchRounded sx={{ color: "#98A2B3" }} />
                </InputAdornment>
              ),
            },
          }}
        />

        {/* Right section */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          <IconButton>
            <Badge badgeContent={3} color="error">
              <NotificationsNoneRounded />
            </Badge>
          </IconButton>

          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.5,
            }}
          >
            <Avatar
              sx={{
                bgcolor: "#635BFF",
                width: 40,
                height: 40,
              }}
            >
              C
            </Avatar>

            <Box>
              <Typography
                component="p"
                sx={{ fontSize: 14, fontWeight: 600 }}
              >
                Chaima
              </Typography>

              <Typography
                component="p"
                sx={{ fontSize: 12, color: "#98A2B3" }}
              >
                User
              </Typography>
            </Box>
          </Box>
        </Box>
      </Toolbar>
    </AppBar>
  );
}
