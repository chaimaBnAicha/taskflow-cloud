
import { useEffect, useState } from "react";

import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Alert,
} from "@mui/material";

import {
  AssignmentRounded,
  CheckCircleRounded,
  PendingActionsRounded,
  TrendingUpRounded,
} from "@mui/icons-material";

import taskService from "../../services/taskService";
import type { TaskResponse } from "../../services/taskService";

export default function Dashboard() {
  const [tasks, setTasks] = useState<TaskResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        setLoading(true);
        const data = await taskService.getAll();
        setTasks(data);
        setError("");
      } catch {
        setError("Unable to load dashboard data.");
      } finally {
        setLoading(false);
      }
    };

    fetchTasks();
  }, []);

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(
    (task) => task.status === "DONE"
  ).length;

  const inProgressTasks = tasks.filter(
    (task) => task.status === "IN_PROGRESS"
  ).length;

  const todoTasks = tasks.filter(
    (task) => task.status === "TODO"
  ).length;

  const productivity =
    totalTasks > 0
      ? Math.round((completedTasks / totalTasks) * 100)
      : 0;

  const stats = [
    {
      title: "Total Tasks",
      value: totalTasks,
      icon: <AssignmentRounded />,
      color: "#635BFF",
      background: "#F0EFFF",
    },
    {
      title: "Completed",
      value: completedTasks,
      icon: <CheckCircleRounded />,
      color: "#12B76A",
      background: "#ECFDF3",
    },
    {
      title: "In Progress",
      value: inProgressTasks,
      icon: <PendingActionsRounded />,
      color: "#F79009",
      background: "#FFFAEB",
    },
    {
      title: "Productivity",
      value: `${productivity}%`,
      icon: <TrendingUpRounded />,
      color: "#2E90FA",
      background: "#EFF8FF",
    },
  ];

  const recentTasks = [...tasks]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
    )
    .slice(0, 5);

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "DONE":
        return "Completed";
      case "IN_PROGRESS":
        return "In Progress";
      default:
        return "To Do";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "DONE":
        return "success";
      case "IN_PROGRESS":
        return "warning";
      default:
        return "default";
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
          Dashboard
        </Typography>

        <Typography color="text.secondary">
          Welcome back! Here's an overview of your workspace.
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Statistics */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {stats.map((stat) => (
          <Grid key={stat.title} size={{ xs: 12, sm: 6, lg: 3 }}>
            <Card
              elevation={0}
              sx={{
                border: "1px solid #EAECF0",
                borderRadius: 3,
              }}
            >
              <CardContent sx={{ p: 3 }}>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    mb: 2,
                  }}
                >
                  <Typography color="text.secondary" variant="body2">
                    {stat.title}
                  </Typography>

                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      width: 40,
                      height: 40,
                      borderRadius: 2,
                      color: stat.color,
                      backgroundColor: stat.background,
                    }}
                  >
                    {stat.icon}
                  </Box>
                </Box>

                <Typography variant="h4" sx={{ fontWeight: 700 }}>
                  {stat.value}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Task Summary */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
          Task Overview
        </Typography>

        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Card elevation={0} sx={{ border: "1px solid #EAECF0", borderRadius: 3 }}>
              <CardContent>
                <Typography color="text.secondary" variant="body2">
                  To Do
                </Typography>
                <Typography variant="h5" sx={{ fontWeight: 700, mt: 1 }}>
                  {todoTasks}
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            <Card elevation={0} sx={{ border: "1px solid #EAECF0", borderRadius: 3 }}>
              <CardContent>
                <Typography color="text.secondary" variant="body2">
                  Completion Rate
                </Typography>
                <Typography variant="h5" sx={{ fontWeight: 700, mt: 1 }}>
                  {productivity}%
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Box>

      {/* Recent Tasks */}
      <Card
        elevation={0}
        sx={{
          border: "1px solid #EAECF0",
          borderRadius: 3,
        }}
      >
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ fontWeight: 700, mb: 3 }}>
            Recent Tasks
          </Typography>

          {recentTasks.length === 0 ? (
            <Typography color="text.secondary">
              No tasks yet. Create your first task!
            </Typography>
          ) : (
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
              {recentTasks.map((task) => (
                <Box
                  key={task.id}
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 2,
                    p: 2,
                    border: "1px solid #F2F4F7",
                    borderRadius: 2,
                  }}
                >
                  <Box sx={{ minWidth: 0 }}>
                    <Typography sx={{ fontWeight: 600 }}>
                      {task.title}
                    </Typography>

                    <Typography variant="caption" color="text.secondary">
                      {task.dueDate
                        ? `Due date: ${task.dueDate}`
                        : "No due date"}
                    </Typography>
                  </Box>

                  <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                    <Chip
                      size="small"
                      label={getStatusLabel(task.status)}
                      color={getStatusColor(task.status)}
                    />

                    <Chip
                      size="small"
                      label={task.priority}
                      variant="outlined"
                    />
                  </Box>
                </Box>
              ))}
            </Box>
          )}
        </CardContent>
      </Card>
    </Box>
  );
}
