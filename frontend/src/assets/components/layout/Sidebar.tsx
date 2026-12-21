import {
  Box,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  Divider,
} from "@mui/material";

import {
  DashboardRounded,
  AssignmentRounded,
  FolderRounded,
  CalendarMonthRounded,
  SettingsRounded,
  AutoAwesomeRounded,
} from "@mui/icons-material";

import { NavLink } from "react-router-dom";

const drawerWidth = 260;

const menuItems = [
  {
    title: "Dashboard",
    path: "/dashboard",
    icon: <DashboardRounded />,
  },
  {
    title: "My Projects",
    path: "/projects",
    icon: <FolderRounded />,
  },
  {
    title: "My Tasks",
    path: "/tasks",
    icon: <AssignmentRounded />,
  },
  {
    title: "Calendar",
    path: "/calendar",
    icon: <CalendarMonthRounded />,
  },
  {
    title: "Settings",
    path: "/settings",
    icon: <SettingsRounded />,
  },
];

export default function Sidebar() {
  return (
    <Drawer
      variant="permanent"
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        "& .MuiDrawer-paper": {
          width: drawerWidth,
          boxSizing: "border-box",
          borderRight: 1,
          borderColor: "divider",
          bgcolor: "background.paper",
          px: 2,
          py: 2.5,
        },
      }}
    >
      {/* Brand */}
      <Box sx={{ px: 1.5, py: 1.5, mb: 2 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.2 }}>
          <Box
            sx={{
              width: 34,
              height: 34,
              borderRadius: 2,
              bgcolor: "primary.main",
              color: "#fff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <AutoAwesomeRounded fontSize="small" />
          </Box>

          <Box>
            <Typography sx={{ fontWeight: 750, fontSize: 17, lineHeight: 1.2 }}>
              TaskFlow
            </Typography>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ letterSpacing: 1 }}
            >
              CLOUD WORKSPACE
            </Typography>
          </Box>
        </Box>
      </Box>

      <Divider sx={{ mb: 3 }} />

      {/* Workspace navigation */}
     {/* Workspace navigation */}
<Typography
  variant="caption"
  color="text.secondary"
  sx={{
    px: 1.5,
    mb: 1.2,
    letterSpacing: 1,
    fontWeight: 700,
  }}
>
  WORKSPACE
</Typography>

      <List disablePadding>
        {menuItems.map((item) => (
          <ListItemButton
            key={item.title}
            component={NavLink}
            to={item.path}
            sx={{
              borderRadius: 2,
              mb: 0.5,
              minHeight: 42,
              px: 1.5,
              color: "text.secondary",
              transition: "all 0.2s ease",

              "&:hover": {
                bgcolor: "action.hover",
                color: "text.primary",
              },

              "&.active": {
                bgcolor: "action.selected",
                color: "primary.main",
                "& .MuiListItemIcon-root": {
                  color: "primary.main",
                },
              },
            }}
          >
            <ListItemIcon
              sx={{
                color: "inherit",
                minWidth: 36,
              }}
            >
              {item.icon}
            </ListItemIcon>

            <ListItemText
              primary={item.title}
              slotProps={{
                primary: {
                  sx: {
                    fontSize: 14,
                    fontWeight: 600,
                  },
                },
              }}
            />
          </ListItemButton>
        ))}
      </List>

      <Box sx={{ flexGrow: 1 }} />

      <Divider sx={{ mb: 2 }} />

      <Box sx={{ px: 1.5, pb: 1 }}>
        <Typography variant="caption" color="text.secondary">
          TaskFlow Cloud · 2026
        </Typography>
      </Box>
    </Drawer>
  );
}
