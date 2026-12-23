
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  MenuItem,
  TextField,
  Typography,
  CircularProgress,
  LinearProgress,
  Divider,
  InputAdornment,
  Paper,
} from "@mui/material";

import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import SearchIcon from "@mui/icons-material/Search";
import FolderOpenIcon from "@mui/icons-material/FolderOpen";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import PendingActionsIcon from "@mui/icons-material/PendingActions";
import PauseCircleIcon from "@mui/icons-material/PauseCircle";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import EventIcon from "@mui/icons-material/Event";
import SortIcon from "@mui/icons-material/Sort";

import projectService, {
  type ProjectRequest,
  type ProjectResponse,
  type ProjectStatus,
} from "../../services/projectService";

import taskService, {
  type TaskRequest,
  type TaskResponse,
} from "../../services/taskService";

import aiService, {
  type GeneratedProjectPlan,
} from "../../services/aiService";

// --------------------------------------------------
// CONSTANTS
// --------------------------------------------------

const emptyProject: ProjectRequest = {
  name: "",
  description: "",
  startDate: null,
  deadline: null,
  status: "PLANNING",
};

const statusLabels: Record<ProjectStatus, string> = {
  PLANNING: "Planning",
  IN_PROGRESS: "In Progress",
  COMPLETED: "Completed",
  ON_HOLD: "On Hold",
};

const statusColors: Record<
  ProjectStatus,
  "default" | "primary" | "success" | "warning"
> = {
  PLANNING: "default",
  IN_PROGRESS: "primary",
  COMPLETED: "success",
  ON_HOLD: "warning",
};

// --------------------------------------------------
// DATE HELPERS
// --------------------------------------------------

const formatDate = (date: string | null) => {
  if (!date) return "Not defined";

  const parsedDate = new Date(`${date}T00:00:00`);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not defined";
  }

  return parsedDate.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const isOverdue = (deadline: string | null) => {
  if (!deadline) return false;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const deadlineDate = new Date(`${deadline}T00:00:00`);

  return (
    !Number.isNaN(deadlineDate.getTime()) &&
    deadlineDate < today
  );
};

// --------------------------------------------------
// MAIN COMPONENT
// --------------------------------------------------

export default function Projects() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState<ProjectResponse[]>([]);
  const [tasks, setTasks] = useState<TaskResponse[]>([]);
  const [tasksError, setTasksError] = useState("");
  const [form, setForm] = useState<ProjectRequest>(emptyProject);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [open, setOpen] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [sortBy, setSortBy] = useState("NEWEST");

  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");
  const [aiPlan, setAiPlan] =
    useState<GeneratedProjectPlan | null>(null);
  const [aiDialogOpen, setAiDialogOpen] = useState(false);
  const [aiProjectId, setAiProjectId] = useState<number | null>(null);
  const [aiSaving, setAiSaving] = useState(false);
  const [aiSavedCount, setAiSavedCount] = useState(0);
  const [aiSaveSuccess, setAiSaveSuccess] = useState("");

  // --------------------------------------------------
  // FETCH PROJECTS
  // --------------------------------------------------

  const fetchProjects = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await projectService.getAll();
      setProjects(data);
    } catch (err) {
      console.error("Error loading projects:", err);
      setError("Unable to load projects. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // --------------------------------------------------
  // FETCH TASKS FOR PROJECT PROGRESS
  // --------------------------------------------------

  const fetchTasks = async () => {
    try {
      setTasksError("");
      const data = await taskService.getAll();
      setTasks(data);
    } catch (err) {
      console.error("Error loading tasks:", err);
      setTasksError("Unable to load task statistics.");
    }
  };

  useEffect(() => {
    fetchProjects();
    fetchTasks();
  }, []);

  // --------------------------------------------------
  // TASK STATISTICS PER PROJECT
  // --------------------------------------------------

  const getProjectTaskStats = (projectId: number) => {
    const projectTasks = tasks.filter(
      (task) => task.projectId === projectId
    );

    const total = projectTasks.length;
    const completed = projectTasks.filter(
      (task) => task.status === "DONE"
    ).length;
    const inProgress = projectTasks.filter(
      (task) => task.status === "IN_PROGRESS"
    ).length;
    const progress = total > 0
      ? Math.round((completed / total) * 100)
      : 0;

    return { total, completed, inProgress, progress };
  };

  // --------------------------------------------------
  // STATISTICS
  // --------------------------------------------------

  const statistics = useMemo(() => {
    return {
      total: projects.length,

      inProgress: projects.filter(
        (project) => project.status === "IN_PROGRESS"
      ).length,

      completed: projects.filter(
        (project) => project.status === "COMPLETED"
      ).length,

      onHold: projects.filter(
        (project) => project.status === "ON_HOLD"
      ).length,
    };
  }, [projects]);

  // --------------------------------------------------
  // SEARCH, FILTER AND SORT
  // --------------------------------------------------

  const filteredProjects = useMemo(() => {
    let result = [...projects];

    if (search.trim()) {
      const query = search.toLowerCase().trim();

      result = result.filter(
        (project) =>
          project.name.toLowerCase().includes(query) ||
          (project.description ?? "")
            .toLowerCase()
            .includes(query)
      );
    }

    if (statusFilter !== "ALL") {
      result = result.filter(
        (project) => project.status === statusFilter
      );
    }

    result.sort((a, b) => {
      if (sortBy === "OLDEST") {
        return (
          new Date(a.createdAt).getTime() -
          new Date(b.createdAt).getTime()
        );
      }

      if (sortBy === "NAME") {
        return a.name.localeCompare(b.name);
      }

      if (sortBy === "DEADLINE") {
        if (!a.deadline) return 1;
        if (!b.deadline) return -1;

        return (
          new Date(a.deadline).getTime() -
          new Date(b.deadline).getTime()
        );
      }

      return (
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
      );
    });

    return result;
  }, [projects, search, statusFilter, sortBy]);

  // --------------------------------------------------
  // CREATE PROJECT
  // --------------------------------------------------

  const handleOpenCreate = () => {
    setForm({ ...emptyProject });
    setEditingId(null);
    setOpen(true);
  };

  // --------------------------------------------------
  // EDIT PROJECT
  // --------------------------------------------------

  const handleEdit = (project: ProjectResponse) => {
    setForm({
      name: project.name,
      description: project.description ?? "",
      startDate: project.startDate,
      deadline: project.deadline,
      status: project.status,
    });

    setEditingId(project.id);
    setOpen(true);
  };

  // --------------------------------------------------
  // CLOSE FORM
  // --------------------------------------------------

  const handleClose = () => {
    setOpen(false);
    setForm({ ...emptyProject });
    setEditingId(null);
  };

  // --------------------------------------------------
  // SAVE PROJECT
  // --------------------------------------------------

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();

    try {
      setLoading(true);
      setError("");

      if (editingId !== null) {
        await projectService.update(editingId, form);
      } else {
        await projectService.create(form);
      }

      handleClose();
      await fetchProjects();
    } catch (err) {
      console.error("Error saving project:", err);

      setError(
        "Unable to save project. Please check your information."
      );
    } finally {
      setLoading(false);
    }
  };

  // --------------------------------------------------
  // DELETE PROJECT
  // --------------------------------------------------

  const handleDelete = async (id: number) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this project?"
    );

    if (!confirmed) return;

    try {
      setLoading(true);
      setError("");

      await projectService.delete(id);
      await fetchProjects();
    } catch (err) {
      console.error("Error deleting project:", err);
      setError("Unable to delete project.");
    } finally {
      setLoading(false);
    }
  };

  // --------------------------------------------------
  // GENERATE AI PLAN
  // --------------------------------------------------


const handleGeneratePlan = async (
  project: ProjectResponse
) => {
  const description = project.description?.trim();

  // Validate description before calling the API
  if (!description) {
    setAiPlan(null);
    setAiProjectId(project.id);
    setAiSavedCount(0);
    setAiSaveSuccess("");
    setAiError(
      "This project has no description. Please edit the project and add a description before generating tasks with AI."
    );
    setAiDialogOpen(true);
    return;
  }

  // Validate minimum description quality
  const words = description.split(/\s+/);

  if (description.length < 20 || words.length < 3) {
    setAiPlan(null);
    setAiProjectId(project.id);
    setAiSavedCount(0);
    setAiSaveSuccess("");
    setAiError(
      "The project description is too short. Please provide at least 20 characters and 3 words."
    );
    setAiDialogOpen(true);
    return;
  }

  try {
    setAiLoading(true);
    setAiError("");
    setAiPlan(null);
    setAiProjectId(project.id);
    setAiSavedCount(0);
    setAiSaveSuccess("");
    setAiDialogOpen(true);

    const plan = await aiService.generateProjectPlan(
      project.id
    );

    setAiPlan(plan);

  } catch (err) {
    console.error("Error generating AI plan:", err);

    setAiError(
      "Unable to generate the project plan. Please try again."
    );

  } finally {
    setAiLoading(false);
  }
};


  // Save the generated tasks in the database.
  // aiSavedCount lets us resume after a partial failure without
  // creating duplicates for tasks that were already saved.
  const handleSaveAiTasks = async () => {
    if (!aiPlan || aiProjectId === null || aiSaving) return;

    const generatedTasks = aiPlan.phases.flatMap((phase) => phase.tasks);

    if (generatedTasks.length === 0) {
      setAiError("The generated plan does not contain any tasks.");
      return;
    }

    let savedCount = aiSavedCount;

    try {
      setAiSaving(true);
      setAiError("");
      setAiSaveSuccess("");

      for (let index = savedCount; index < generatedTasks.length; index++) {
        const generatedTask = generatedTasks[index];

        const taskData: TaskRequest = {
          title: generatedTask.title.trim(),
          description: generatedTask.description ?? "",
          status: "TODO",
          priority: generatedTask.priority,
          startDate: null,
          dueDate: generatedTask.dueDate || null,
          projectId: aiProjectId,
        };

        await taskService.create(taskData);
        savedCount = index + 1;
        setAiSavedCount(savedCount);
      }

      await fetchTasks();
      setAiSaveSuccess(`${generatedTasks.length} task(s) saved successfully. The project task statistics have been refreshed.`);
    } catch (err) {
      console.error("Error saving AI-generated tasks:", err);
      setAiError(
        `Saving stopped after ${savedCount} task(s). Click the save button again to retry the remaining tasks.`
      );
    } finally {
      setAiSaving(false);
    }
  };

  const handleCloseAiDialog = () => {
    if (aiLoading || aiSaving) return;

    setAiDialogOpen(false);
    setAiPlan(null);
    setAiError("");
    setAiSaveSuccess("");
    setAiSavedCount(0);
    setAiProjectId(null);
  };

  // --------------------------------------------------
  // AI PRIORITY COLORS
  // --------------------------------------------------

  const getPriorityColor = (
    priority: string
  ): "error" | "warning" | "success" | "default" => {
    switch (priority) {
      case "HIGH":
        return "error";

      case "MEDIUM":
        return "warning";

      case "LOW":
        return "success";

      default:
        return "default";
    }
  };

  // --------------------------------------------------
  // STATISTICS CARDS
  // --------------------------------------------------

  const statCards = [
    {
      title: "Total Projects",
      value: statistics.total,
      icon: <FolderOpenIcon />,
      color: "#6366F1",
      background: "#EEF2FF",
    },
    {
      title: "In Progress",
      value: statistics.inProgress,
      icon: <PendingActionsIcon />,
      color: "#2563EB",
      background: "#EFF6FF",
    },
    {
      title: "Completed",
      value: statistics.completed,
      icon: <CheckCircleIcon />,
      color: "#16A34A",
      background: "#F0FDF4",
    },
    {
      title: "On Hold",
      value: statistics.onHold,
      icon: <PauseCircleIcon />,
      color: "#D97706",
      background: "#FFFBEB",
    },
  ];

  // --------------------------------------------------
  // RENDER
  // --------------------------------------------------

  return (
    <Box
      sx={{
        width: "100%",
        maxWidth: "none",
        p: 0,
      }}
    >
      {/* PAGE HEADER */}

      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: {
            xs: "flex-start",
            sm: "center",
          },
          flexDirection: {
            xs: "column",
            sm: "row",
          },
          gap: 2,
          mb: 4,
        }}
      >
        <Box>
          <Typography
            variant="h4"
            sx={{
              fontWeight: 800,
              letterSpacing: "-1px",
            }}
          >
            Projects Overview
          </Typography>

          <Typography
            color="text.secondary"
            sx={{ mt: 0.7 }}
          >
            Manage, organize and track all your projects in one place.
          </Typography>
        </Box>

        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleOpenCreate}
          sx={{
            borderRadius: 2.5,
            px: 3,
            py: 1.3,
            textTransform: "none",
            fontWeight: 700,
            boxShadow: "0 4px 12px rgba(99,102,241,0.22)",
            background: "#6366F1",
            "&:hover": {
              background: "#4F46E5",
            },
          }}
        >
          Create Project
        </Button>
      </Box>

      {/* ERROR MESSAGE */}

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {tasksError && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          {tasksError}
        </Alert>
      )}

      {/* STATISTICS */}

      <Grid
        container
        spacing={2.5}
        sx={{ mb: 4 }}
      >
        {statCards.map((stat) => (
          <Grid
            key={stat.title}
            size={{ xs: 12, sm: 6, lg: 3 }}
          >
            <Card
              elevation={0}
              sx={{
                border: "1px solid",
                borderColor: "divider",
                borderRadius: 3,
                bgcolor: "background.paper",
                height: "100%",
                transition: "border-color 0.2s ease, transform 0.2s ease",
                "&:hover": {
                  borderColor: "primary.light",
                  transform: "translateY(-2px)",
                },
              }}
            >
              <CardContent sx={{ p: 2.5 }}>
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <Box>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                     sx={{ fontWeight: 600 }}>
                      {stat.title}
                    </Typography>

                    <Typography
                      variant="h4"
                      sx={{ fontWeight: 800, mt: 1 }}
                    >
                      {stat.value}
                    </Typography>
                  </Box>

                  <Box
                    sx={{
                      width: 48,
                      height: 48,
                      borderRadius: 2.5,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: stat.color,
                      bgcolor: "action.hover",
                      "& svg": {
                        fontSize: 26,
                      },
                    }}
                  >
                    {stat.icon}
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* PROJECT LIST HEADER */}

      <Box sx={{ mb: 2.5 }}>
        <Typography variant="h6" sx={{ fontWeight: 800 }}>
          All Projects
        </Typography>

        <Typography
          variant="body2"
          color="text.secondary"
        >
          {filteredProjects.length} project(s) found
        </Typography>
      </Box>

      {/* SEARCH AND FILTERS */}

      <Paper
        elevation={0}
        sx={{
          p: 2,
          mb: 3,
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 3,
        }}
      >
        <Grid
          container
          spacing={2}
          sx={{ alignItems: "center" }}
        >
          <Grid size={{ xs: 12, md: 5 }}>
            <TextField
              fullWidth
              size="small"
              placeholder="Search projects..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon color="action" />
                    </InputAdornment>
                  ),
                },
              }}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 3.5 }}>
            <TextField
              select
              fullWidth
              size="small"
              label="Filter by status"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value)
              }
            >
              <MenuItem value="ALL">
                All statuses
              </MenuItem>

              {Object.entries(statusLabels).map(
                ([value, label]) => (
                  <MenuItem key={value} value={value}>
                    {label}
                  </MenuItem>
                )
              )}
            </TextField>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 3.5 }}>
            <TextField
              select
              fullWidth
              size="small"
              label="Sort projects"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SortIcon color="action" />
                    </InputAdornment>
                  ),
                },
              }}
            >
              <MenuItem value="NEWEST">
                Newest first
              </MenuItem>

              <MenuItem value="OLDEST">
                Oldest first
              </MenuItem>

              <MenuItem value="NAME">
                Name (A-Z)
              </MenuItem>

              <MenuItem value="DEADLINE">
                Deadline
              </MenuItem>
            </TextField>
          </Grid>
        </Grid>
      </Paper>

      {/* LOADING */}

      {loading && projects.length === 0 && (
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            py: 6,
          }}
        >
          <CircularProgress />
        </Box>
      )}

      {/* EMPTY STATE */}

      {!loading && projects.length === 0 && !error && (
        <Card
          elevation={0}
          sx={{
            border: "1px dashed",
            borderColor: "divider",
            borderRadius: 3,
          }}
        >
          <CardContent
            sx={{
              textAlign: "center",
              py: 7,
            }}
          >
            <FolderOpenIcon
              sx={{
                fontSize: 55,
                color: "text.disabled",
                mb: 2,
              }}
            />

            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              No projects yet
            </Typography>

            <Typography
              color="text.secondary"
              sx={{ my: 1.5 }}
            >
              Create your first project to start organizing your work.
            </Typography>

            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={handleOpenCreate}
              sx={{
                mt: 1,
                textTransform: "none",
              }}
            >
              Create your first project
            </Button>
          </CardContent>
        </Card>
      )}

      {/* NO SEARCH RESULTS */}

      {!loading &&
        projects.length > 0 &&
        filteredProjects.length === 0 && (
          <Paper
            elevation={0}
            sx={{
              p: 5,
              textAlign: "center",
              border: "1px solid",
              borderColor: "divider",
              borderRadius: 3,
            }}
          >
            <SearchIcon
              sx={{
                fontSize: 45,
                color: "text.disabled",
              }}
            />

            <Typography
              sx={{ fontWeight: 700, mt: 1 }}
            >
              No matching projects
            </Typography>

            <Typography
              color="text.secondary"
              variant="body2"
            >
              Try another search term or change your filters.
            </Typography>

            <Button
              sx={{
                mt: 2,
                textTransform: "none",
              }}
              onClick={() => {
                setSearch("");
                setStatusFilter("ALL");
              }}
            >
              Clear filters
            </Button>
          </Paper>
        )}

      {/* PROJECT CARDS */}

      <Grid container spacing={2.5}>
        {filteredProjects.map((project) => (
          <Grid
            key={project.id}
            size={{
              xs: 12,
              sm: 6,
              lg: filteredProjects.length === 1 ? 8 : 4,
            }}
          >
            <Card
              elevation={0}
              sx={{
                height: "100%",
                bgcolor: "background.paper",
                border: "1px solid",
                borderColor: "divider",
                borderRadius: 3,
                transition: "all 0.2s ease",
                "&:hover": {
                  transform: "translateY(-3px)",
                  borderColor: "primary.light",
                  boxShadow: (theme) =>
                    `0 8px 24px ${
                      theme.palette.mode === "dark"
                        ? "rgba(0,0,0,0.25)"
                        : "rgba(31,35,45,0.06)"
                    }`,
                },
              }}
            >
              <CardContent
                sx={{
                  p: { xs: 2.25, md: 3 },
                  display: "flex",
                  flexDirection: "column",
                  height: "100%",
                  boxSizing: "border-box",
                }}
              >
                {/* CARD TITLE */}

                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    gap: 1,
                  }}
                >
                  <Box sx={{ minWidth: 0 }}>
                    <Typography
                      variant="h6"
                      sx={{ fontWeight: 800,
                        overflowWrap: "anywhere",
                        lineHeight: 1.4,
                      }}
                    >
                      {project.name}
                    </Typography>

                    <Typography
                      variant="caption"
                      color="text.secondary"
                    >
                      Project #{project.id}
                    </Typography>
                  </Box>

                  <Chip
                    size="small"
                    label={statusLabels[project.status]}
                    color={statusColors[project.status]}
                    sx={{
                      fontWeight: 700,
                      flexShrink: 0,
                    }}
                  />
                </Box>

                {/* DESCRIPTION */}

                <Typography
                  color="text.secondary"
                  variant="body2"
                  sx={{
                    mt: 2,
                    mb: 2.5,
                    minHeight: 42,
                    display: "-webkit-box",
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: "vertical",
                    overflow: "hidden",
                  }}
                >
                  {project.description ||
                    "No description provided."}
                </Typography>

                <Divider sx={{ mb: 2 }} />

                {/* PROJECT DATES */}

                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 1.5,
                    mb: 2,
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1.2,
                    }}
                  >
                    <CalendarMonthIcon
                      sx={{
                        fontSize: 19,
                        color: "text.secondary",
                      }}
                    />

                    <Box>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                      >
                        Start date
                      </Typography>

                      <Typography
                        variant="body2"
                       sx={{ fontWeight: 600 }}>
                        {formatDate(project.startDate)}
                      </Typography>
                    </Box>
                  </Box>

                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1.2,
                    }}
                  >
                    <EventIcon
                      sx={{
                        fontSize: 19,
                        color: "text.secondary",
                      }}
                    />

                    <Box>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                      >
                        Deadline
                      </Typography>

                      <Typography
                        variant="body2"
                        color={
                          isOverdue(project.deadline) &&
                          project.status !== "COMPLETED"
                            ? "error.main"
                            : "text.primary"
                        }
                       sx={{ fontWeight: 600 }}>
                        {formatDate(project.deadline)}

                        {isOverdue(project.deadline) &&
                          project.status !== "COMPLETED" &&
                          " · Overdue"}
                      </Typography>
                    </Box>
                  </Box>
                </Box>

                {/* TASK PROGRESS */}

                {(() => {
                  const stats = getProjectTaskStats(project.id);

                  return (
                    <Box sx={{ mb: 2 }}>
                      <Box
                        sx={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          mb: 1,
                        }}
                      >
                        <Typography variant="body2" sx={{ fontWeight: 700 }}>
                          Task Progress
                        </Typography>

                        <Typography
                          variant="body2"
                          color="primary.main"
                         sx={{ fontWeight: 800 }}>
                          {stats.progress}%
                        </Typography>
                      </Box>

                      <LinearProgress
                        variant="determinate"
                        value={stats.progress}
                        sx={{
                          height: 7,
                          borderRadius: 5,
                          bgcolor: "action.selected",
                          "& .MuiLinearProgress-bar": {
                            borderRadius: 5,
                            bgcolor:
                              stats.progress === 100
                                ? "success.main"
                                : "primary.main",
                          },
                        }}
                      />

                      <Box
                        sx={{
                          display: "flex",
                          flexWrap: "wrap",
                          gap: 1,
                          mt: 1.5,
                        }}
                      >
                        <Chip
                          size="small"
                          label={`${stats.total} Total`}
                          variant="outlined"
                        />
                        <Chip
                          size="small"
                          label={`${stats.completed} Completed`}
                          color="success"
                        />
                        <Chip
                          size="small"
                          label={`${stats.inProgress} In Progress`}
                          color="warning"
                        />
                      </Box>

                      {stats.total === 0 && (
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          sx={{ display: "block", mt: 1 }}
                        >
                          No tasks assigned to this project yet.
                        </Typography>
                      )}
                    </Box>
                  );
                })()}

                <Button
                  fullWidth
                  variant="outlined"
                  onClick={() => navigate(`/tasks?projectId=${project.id}`)}
                  sx={{
                    mt: 1,
                    mb: 2,
                    borderRadius: 2,
                    textTransform: "none",
                    fontWeight: 700,
                  }}
                >
                  View project tasks
                </Button>

                <Box sx={{ flexGrow: 1 }} />

                <Divider sx={{ mb: 2 }} />

                {/* AI ACTION */}

                <Button
                  fullWidth
                  variant="outlined"
                  color="secondary"
                  startIcon={<AutoAwesomeIcon />}
                  onClick={() =>
                    handleGeneratePlan(project)
                  }
                  disabled={aiLoading}
                  sx={{
                    mb: 1.5,
                    borderRadius: 2,
                    textTransform: "none",
                    fontWeight: 700,
                    py: 1,
                  }}
                >
                  Generate with AI
                </Button>

                {/* CARD ACTIONS */}

                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "flex-end",
                    gap: 1,
                  }}
                >
                  <Button
                    size="small"
                    color="primary"
                    startIcon={<EditIcon />}
                    onClick={() => handleEdit(project)}
                    sx={{ textTransform: "none" }}
                  >
                    Edit
                  </Button>

                  <Button
                    size="small"
                    color="error"
                    startIcon={<DeleteIcon />}
                    onClick={() =>
                      handleDelete(project.id)
                    }
                    sx={{ textTransform: "none" }}
                  >
                    Delete
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* CREATE / EDIT DIALOG */}

      <Dialog
        open={open}
        onClose={handleClose}
        fullWidth
        maxWidth="sm"
      >
        <Box
          component="form"
          onSubmit={handleSubmit}
        >
          <DialogTitle sx={{ fontWeight: 800 }}>
            {editingId !== null
              ? "Edit Project"
              : "Create New Project"}
          </DialogTitle>

          <DialogContent>
            <TextField
              fullWidth
              required
              label="Project name"
              margin="normal"
              value={form.name}
              onChange={(e) =>
                setForm({
                  ...form,
                  name: e.target.value,
                })
              }
            />

            <TextField
              fullWidth
              multiline
              rows={3}
              label="Description"
              margin="normal"
              value={form.description}
              onChange={(e) =>
                setForm({
                  ...form,
                  description: e.target.value,
                })
              }
            />

            <TextField
              fullWidth
              type="date"
              label="Start date"
              margin="normal"
              slotProps={{
                inputLabel: { shrink: true },
              }}
              value={form.startDate ?? ""}
              onChange={(e) =>
                setForm({
                  ...form,
                  startDate: e.target.value || null,
                })
              }
            />

            <TextField
              fullWidth
              type="date"
              label="Deadline"
              margin="normal"
              slotProps={{
                inputLabel: { shrink: true },
              }}
              value={form.deadline ?? ""}
              onChange={(e) =>
                setForm({
                  ...form,
                  deadline: e.target.value || null,
                })
              }
            />

            <TextField
              select
              fullWidth
              label="Status"
              margin="normal"
              value={form.status}
              onChange={(e) =>
                setForm({
                  ...form,
                  status: e.target.value as ProjectStatus,
                })
              }
            >
              {Object.entries(statusLabels).map(
                ([value, label]) => (
                  <MenuItem key={value} value={value}>
                    {label}
                  </MenuItem>
                )
              )}
            </TextField>
          </DialogContent>

          <DialogActions sx={{ p: 3 }}>
            <Button
              onClick={handleClose}
              color="inherit"
            >
              Cancel
            </Button>

            <Button
              type="submit"
              variant="contained"
              disabled={
                loading || !form.name.trim()
              }
            >
              {editingId !== null
                ? "Save Changes"
                : "Create Project"}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* AI PLAN DIALOG */}

      <Dialog
        open={aiDialogOpen}
        onClose={handleCloseAiDialog}
        fullWidth
        maxWidth="md"
      >
        <DialogTitle>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
            }}
          >
            <AutoAwesomeIcon color="secondary" />

            <Typography
              variant="h6"
             sx={{ fontWeight: 800 }}>
              AI Generated Project Plan
            </Typography>
          </Box>
        </DialogTitle>

        <DialogContent dividers>
          {/* AI LOADING */}

          {aiLoading && (
            <Box
              sx={{
                textAlign: "center",
                py: 5,
              }}
            >
              <CircularProgress />

              <Typography
                sx={{ mt: 2 }}
                color="text.secondary"
              >
                AI is analyzing your project and generating tasks...
              </Typography>
            </Box>
          )}

          {/* AI ERROR */}

          {aiError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {aiError}
            </Alert>
          )}

          {aiSaveSuccess && (
            <Alert severity="success" sx={{ mb: 2 }}>
              {aiSaveSuccess}
            </Alert>
          )}

          {/* AI RESULT */}

          {aiPlan && (
            <Box>
              <Typography
                variant="h5"
               sx={{ fontWeight: 800 }}>
                {aiPlan.projectName}
              </Typography>

              <Typography
                color="text.secondary"
                sx={{ mt: 1, mb: 3 }}
              >
                {aiPlan.summary}
              </Typography>

              {aiPlan.phases.map(
                (phase, phaseIndex) => (
                  <Card
                    key={`${phase.name}-${phaseIndex}`}
                    variant="outlined"
                    sx={{
                      mb: 2,
                      borderRadius: 2,
                    }}
                  >
                    <CardContent>
                      <Typography
                        variant="h6"
                       sx={{ fontWeight: 800 }}>
                        {phaseIndex + 1}. {phase.name}
                      </Typography>

                      <Typography
                        color="text.secondary"
                        sx={{ mb: 2 }}
                      >
                        {phase.description}
                      </Typography>

                      {phase.tasks.map(
                        (task, taskIndex) => (
                          <Box
                            key={`${task.title}-${taskIndex}`}
                            sx={{
                              border: 1,
                              borderColor: "divider",
                              borderRadius: 2,
                              p: 2,
                              mb: 1,
                            }}
                          >
                            <Box
                              sx={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                flexWrap: "wrap",
                                gap: 1,
                              }}
                            >
                              <Typography sx={{ fontWeight: 700 }}>
                                {task.title}
                              </Typography>

                              <Chip
                                size="small"
                                label={task.priority}
                                color={getPriorityColor(
                                  task.priority
                                )}
                              />
                            </Box>

                            <Typography
                              variant="body2"
                              color="text.secondary"
                              sx={{ mt: 1 }}
                            >
                              {task.description}
                            </Typography>

                            <Typography
                              variant="caption"
                              color="text.secondary"
                              sx={{
                                mt: 1,
                                display: "block",
                              }}
                            >
                              Due date:{" "}
                              {task.dueDate || "Not defined"}
                            </Typography>
                          </Box>
                        )
                      )}
                    </CardContent>
                  </Card>
                )
              )}
            </Box>
          )}
        </DialogContent>

        <DialogActions sx={{ p: 2, justifyContent: "space-between" }}>
          <Button
            onClick={handleCloseAiDialog}
            disabled={aiLoading || aiSaving}
            color="inherit"
          >
            Close
          </Button>

          {aiPlan && (
            <Button
              variant="contained"
              onClick={handleSaveAiTasks}
              disabled={aiSaving || aiSavedCount >= aiPlan.phases.reduce((sum, phase) => sum + phase.tasks.length, 0)}
              startIcon={aiSaving ? <CircularProgress size={18} color="inherit" /> : <CheckCircleIcon />}
              sx={{ textTransform: "none", fontWeight: 700 }}
            >
              {aiSaving
                ? `Saving ${aiSavedCount}...`
                : aiSavedCount > 0
                  ? `Save remaining tasks (${aiSavedCount} saved)`
                  : "Validate & Save Tasks"}
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </Box>
  );
}
