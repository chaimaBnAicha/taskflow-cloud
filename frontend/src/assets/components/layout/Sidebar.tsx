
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
} from "@mui/icons-material";

import { NavLink } from "react-router-dom";

const drawerWidth = 250;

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
          borderRight: "1px solid #EAECF0",
          backgroundColor: "#FFFFFF",
          padding: 2,
        },
      }}
    >
      <Box sx={{ px: 2, py: 3 }}>
        <Typography
          component="h1"
          variant="h5"
          sx={{
            fontWeight: 800,
            color: "#635BFF",
          }}
        >
          TaskFlow
        </Typography>

        <Typography
          component="p"
          variant="caption"
          color="text.secondary"
        >
          CLOUD WORKSPACE
        </Typography>
      </Box>

      <Divider sx={{ mb: 3 }} />

      <Typography
        component="p"
        variant="caption"
        color="text.secondary"
        sx={{ px: 2, mb: 1 }}
      >
        WORKSPACE
      </Typography>

      <List>
        {menuItems.map((item) => (
          <ListItemButton
            key={item.title}
            component={NavLink}
            to={item.path}
            sx={{
              borderRadius: 2,
              mb: 0.5,
              color: "#667085",
              "&.active": {
                backgroundColor: "#F0EFFF",
                color: "#635BFF",
              },
            }}
          >
            <ListItemIcon
              sx={{
                color: "inherit",
                minWidth: 40,
              }}
            >
              {item.icon}
            </ListItemIcon>

            <ListItemText
              primary={
                <Typography
                  component="span"
                  sx={{
                    fontSize: 14,
                    fontWeight: 600,
                  }}
                >
                  {item.title}
                </Typography>
              }
            />
          </ListItemButton>
        ))}
      </List>

      <Box sx={{ flexGrow: 1 }} />

      <Divider sx={{ mb: 2 }} />

      <Typography
        component="p"
        variant="caption"
        color="text.secondary"
        sx={{ px: 2, pb: 1 }}
      >
        TaskFlow Cloud · 2026
      </Typography>
    </Drawer>
  );
}
