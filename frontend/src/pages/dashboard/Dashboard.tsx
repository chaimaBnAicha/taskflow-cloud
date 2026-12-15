
import { useEffect, useMemo, useState } from "react";

import {
  Alert,
  Box,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Grid,
  LinearProgress,
  Stack,
  Typography,
} from "@mui/material";

import {
  AssignmentRounded,
  CheckCircleRounded,
  PendingActionsRounded,
  TrendingUpRounded,
  WarningAmberRounded,
  FlagRounded,
} from "@mui/icons-material";

import taskService from "../../services/taskService";
import type { TaskResponse } from "../../services/taskService";

const COLORS = {
  primary: "#635BFF",
  success: "#12B76A",
  warning: "#F79009",
  danger: "#F04438",
  blue: "#2E90FA",
  background: "#F8F9FC",
};

const normalizeStatus = (status: string) => {
  if (status === "COMPLETED") return "DONE";
  return status;
};

const parseDate = (value?: string | null): Date | null => {
  if (!value) return null;

  const date = new Date(`${String(value).slice(0, 10)}T00:00:00`);

  return Number.isNaN(date.getTime()) ? null : date;
};

const formatDate = (value?: string | null) => {
  const date = parseDate(value);

  if (!date) return "No due date";

  return date.toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

export default function Dashboard() {
  const [tasks, setTasks] = useState<TaskResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        setLoading(true);

        const data = await taskService.getAll();

        setTasks(Array.isArray(data) ? data : []);
        setError("");
      } catch (err) {
        console.error("Dashboard loading error:", err);
        setError("Unable to load dashboard data.");
      } finally {
        setLoading(false);
      }
    };

    fetchTasks();
  }, []);

  const statistics = useMemo(() => {
    const total = tasks.length;

    const completed = tasks.filter(
      (task) => normalizeStatus(task.status) === "DONE"
    ).length;

    const inProgress = tasks.filter(
      (task) => normalizeStatus(task.status) === "IN_PROGRESS"
    ).length;

    const todo = tasks.filter(
      (task) => normalizeStatus(task.status) === "TODO"
    ).length;

    const high = tasks.filter((task) => task.priority === "HIGH").length;
    const medium = tasks.filter((task) => task.priority === "MEDIUM").length;
    const low = tasks.filter((task) => task.priority === "LOW").length;

    const productivity =
      total > 0 ? Math.round((completed / total) * 100) : 0;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const overdue = tasks.filter((task) => {
      const dueDate = parseDate(task.dueDate);

      return (
        dueDate !== null &&
        dueDate < today &&
        normalizeStatus(task.status) !== "DONE"
      );
    });

    const upcoming = tasks
      .filter((task) => {
        const dueDate = parseDate(task.dueDate);

        if (!dueDate || dueDate < today) return false;
        if (normalizeStatus(task.status) === "DONE") return false;

        const limit = new Date(today);
        limit.setDate(limit.getDate() + 7);

        return dueDate <= limit;
      })
      .sort(
        (a, b) =>
          (parseDate(a.dueDate)?.getTime() ?? 0) -
          (parseDate(b.dueDate)?.getTime() ?? 0)
      )
      .slice(0, 5);

    const recent = [...tasks]
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() -
          new Date(a.createdAt).getTime()
      )
      .slice(0, 5);

    return {
      total,
      completed,
      inProgress,
      todo,
      high,
      medium,
      low,
      productivity,
      overdue,
      upcoming,
      recent,
    };
  }, [tasks]);

  const statCards = [
    {
      title: "Total Tasks",
      value: statistics.total,
      icon: <AssignmentRounded />,
      color: COLORS.primary,
      background: "#F0EFFF",
    },
    {
      title: "Completed",
      value: statistics.completed,
      icon: <CheckCircleRounded />,
      color: COLORS.success,
      background: "#ECFDF3",
    },
    {
      title: "In Progress",
      value: statistics.inProgress,
      icon: <PendingActionsRounded />,
      color: COLORS.warning,
      background: "#FFFAEB",
    },
    {
      title: "Productivity",
      value: `${statistics.productivity}%`,
      icon: <TrendingUpRounded />,
      color: COLORS.blue,
      background: "#EFF8FF",
    },
  ];

  const getStatusLabel = (status: string) => {
    switch (normalizeStatus(status)) {
      case "DONE":
        return "Completed";
      case "IN_PROGRESS":
        return "In Progress";
      default:
        return "To Do";
    }
  };

  const getStatusColor = (status: string) => {
    switch (normalizeStatus(status)) {
      case "DONE":
        return "success" as const;
      case "IN_PROGRESS":
        return "warning" as const;
      default:
        return "default" as const;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "HIGH":
        return COLORS.danger;
      case "MEDIUM":
        return COLORS.warning;
      default:
        return COLORS.success;
    }
  };

  const getPercentage = (value: number) =>
    statistics.total > 0
      ? Math.round((value / statistics.total) * 100)
      : 0;

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box
      sx={{
        p: { xs: 1, md: 2 },
        backgroundColor: COLORS.background,
        minHeight: "100%",
      }}
    >
      {/* HEADER */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" fontWeight={800} color="#101828">
          Dashboard
        </Typography>

        <Typography color="text.secondary" sx={{ mt: 1 }}>
          Welcome back! Here's an overview of your workspace.
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* STATISTICS CARDS */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {statCards.map((stat) => (
          <Grid key={stat.title} size={{ xs: 12, sm: 6, lg: 3 }}>
            <Card
              elevation={0}
              sx={{
                height: "100%",
                border: "1px solid #EAECF0",
                borderRadius: 3,
              }}
            >
              <CardContent sx={{ p: 3 }}>
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                  sx={{ mb: 2 }}
                >
                  <Typography color="text.secondary" variant="body2">
                    {stat.title}
                  </Typography>

                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      width: 42,
                      height: 42,
                      borderRadius: 2,
                      color: stat.color,
                      backgroundColor: stat.background,
                    }}
                  >
                    {stat.icon}
                  </Box>
                </Stack>

                <Typography variant="h4" fontWeight={800}>
                  {stat.value}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* PRODUCTIVITY AND STATUS */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Card
            elevation={0}
            sx={{
              height: "100%",
              border: "1px solid #EAECF0",
              borderRadius: 3,
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight={700} sx={{ mb: 3 }}>
                Overall Progress
              </Typography>

              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
                sx={{ mb: 1 }}
              >
                <Typography color="text.secondary" variant="body2">
                  Task completion
                </Typography>

                <Typography fontWeight={800} color={COLORS.primary}>
                  {statistics.productivity}%
                </Typography>
              </Stack>

              <LinearProgress
                variant="determinate"
                value={statistics.productivity}
                sx={{
                  height: 12,
                  borderRadius: 10,
                  backgroundColor: "#EAECF0",
                  "& .MuiLinearProgress-bar": {
                    backgroundColor: COLORS.primary,
                    borderRadius: 10,
                  },
                }}
              />

              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mt: 2 }}
              >
                {statistics.completed} of {statistics.total} tasks completed.
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <Card
            elevation={0}
            sx={{
              height: "100%",
              border: "1px solid #EAECF0",
              borderRadius: 3,
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight={700} sx={{ mb: 3 }}>
                Tasks by Status
              </Typography>

              {[
                {
                  label: "To Do",
                  value: statistics.todo,
                  color: "#98A2B3",
                },
                {
                  label: "In Progress",
                  value: statistics.inProgress,
                  color: COLORS.warning,
                },
                {
                  label: "Completed",
                  value: statistics.completed,
                  color: COLORS.success,
                },
              ].map((item) => (
                <Box key={item.label} sx={{ mb: 2 }}>
                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    sx={{ mb: 0.7 }}
                  >
                    <Typography variant="body2" color="text.secondary">
                      {item.label}
                    </Typography>

                    <Typography variant="body2" fontWeight={700}>
                      {item.value} ({getPercentage(item.value)}%)
                    </Typography>
                  </Stack>

                  <LinearProgress
                    variant="determinate"
                    value={getPercentage(item.value)}
                    sx={{
                      height: 8,
                      borderRadius: 10,
                      backgroundColor: "#EAECF0",
                      "& .MuiLinearProgress-bar": {
                        backgroundColor: item.color,
                        borderRadius: 10,
                      },
                    }}
                  />
                </Box>
              ))}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* PRIORITY AND DEADLINES */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Card
            elevation={0}
            sx={{
              height: "100%",
              border: "1px solid #EAECF0",
              borderRadius: 3,
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Stack
                direction="row"
                alignItems="center"
                spacing={1}
                sx={{ mb: 3 }}
              >
                <FlagRounded color="action" />
                <Typography variant="h6" fontWeight={700}>
                  Tasks by Priority
                </Typography>
              </Stack>

              {[
                { label: "High", value: statistics.high, color: COLORS.danger },
                {
                  label: "Medium",
                  value: statistics.medium,
                  color: COLORS.warning,
                },
                { label: "Low", value: statistics.low, color: COLORS.success },
              ].map((item) => (
                <Stack
                  key={item.label}
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                  sx={{
                    py: 1.5,
                    borderBottom: "1px solid #F2F4F7",
                  }}
                >
                  <Stack direction="row" alignItems="center" spacing={1.5}>
                    <Box
                      sx={{
                        width: 10,
                        height: 10,
                        borderRadius: "50%",
                        backgroundColor: item.color,
                      }}
                    />

                    <Typography>{item.label}</Typography>
                  </Stack>

                  <Typography fontWeight={700}>{item.value}</Typography>
                </Stack>
              ))}
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <Card
            elevation={0}
            sx={{
              height: "100%",
              border: "1px solid #EAECF0",
              borderRadius: 3,
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Stack
                direction="row"
                alignItems="center"
                spacing={1}
                sx={{ mb: 2 }}
              >
                <WarningAmberRounded color="warning" />
                <Typography variant="h6" fontWeight={700}>
                  Overdue Tasks
                </Typography>
              </Stack>

              <Typography
                variant="h3"
                fontWeight={800}
                color={
                  statistics.overdue.length > 0
                    ? COLORS.danger
                    : COLORS.success
                }
              >
                {statistics.overdue.length}
              </Typography>

              <Typography color="text.secondary" variant="body2" sx={{ mt: 1 }}>
                Tasks past their due date and not yet completed.
              </Typography>

              {statistics.overdue.length > 0 && (
                <Stack spacing={1} sx={{ mt: 2 }}>
                  {statistics.overdue.slice(0, 3).map((task) => (
                    <Stack
                      key={task.id}
                      direction="row"
                      justifyContent="space-between"
                      alignItems="center"
                      spacing={1}
                    >
                      <Typography
                        variant="body2"
                        fontWeight={600}
                        sx={{
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {task.title}
                      </Typography>

                      <Typography
                        variant="caption"
                        color="error"
                        sx={{ whiteSpace: "nowrap" }}
                      >
                        {formatDate(task.dueDate)}
                      </Typography>
                    </Stack>
                  ))}
                </Stack>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* RECENT TASKS AND UPCOMING DEADLINES */}
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 7 }}>
          <Card
            elevation={0}
            sx={{
              height: "100%",
              border: "1px solid #EAECF0",
              borderRadius: 3,
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight={700} sx={{ mb: 3 }}>
                Recent Tasks
              </Typography>

              {statistics.recent.length === 0 ? (
                <Typography color="text.secondary">
                  No tasks yet. Create your first task!
                </Typography>
              ) : (
                <Stack spacing={2}>
                  {statistics.recent.map((task) => (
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
                        <Typography fontWeight={600}>
                          {task.title}
                        </Typography>

                        <Typography variant="caption" color="text.secondary">
                          Due date: {formatDate(task.dueDate)}
                        </Typography>
                      </Box>

                      <Stack
                        direction="row"
                        spacing={1}
                        sx={{ flexWrap: "wrap", justifyContent: "flex-end" }}
                      >
                        <Chip
                          size="small"
                          label={getStatusLabel(task.status)}
                          color={getStatusColor(task.status)}
                        />

                        <Chip
                          size="small"
                          label={task.priority}
                          variant="outlined"
                          sx={{
                            borderColor: getPriorityColor(task.priority),
                            color: getPriorityColor(task.priority),
                          }}
                        />
                      </Stack>
                    </Box>
                  ))}
                </Stack>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 5 }}>
          <Card
            elevation={0}
            sx={{
              height: "100%",
              border: "1px solid #EAECF0",
              borderRadius: 3,
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight={700} sx={{ mb: 3 }}>
                Upcoming Deadlines
              </Typography>

              {statistics.upcoming.length === 0 ? (
                <Typography color="text.secondary" variant="body2">
                  No upcoming deadlines in the next 7 days.
                </Typography>
              ) : (
                <Stack spacing={2}>
                  {statistics.upcoming.map((task) => (
                    <Box
                      key={task.id}
                      sx={{
                        p: 2,
                        border: "1px solid #F2F4F7",
                        borderRadius: 2,
                      }}
                    >
                      <Typography fontWeight={600} sx={{ mb: 0.5 }}>
                        {task.title}
                      </Typography>

                      <Stack
                        direction="row"
                        justifyContent="space-between"
                        alignItems="center"
                      >
                        <Typography variant="caption" color="text.secondary">
                          {formatDate(task.dueDate)}
                        </Typography>

                        <Chip
                          size="small"
                          label={task.priority}
                          sx={{
                            color: getPriorityColor(task.priority),
                            fontWeight: 700,
                          }}
                        />
                      </Stack>
                    </Box>
                  ))}
                </Stack>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
