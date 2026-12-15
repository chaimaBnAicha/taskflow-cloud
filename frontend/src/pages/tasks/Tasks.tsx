
import { useEffect, useState, type FormEvent } from "react";
import { useSearchParams } from "react-router-dom";

import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  TextField,
  InputAdornment,
  MenuItem,
  Chip,
  CircularProgress,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Tooltip,
} from "@mui/material";

import {
  AddRounded,
  SearchRounded,
  FilterListRounded,
  EditRounded,
  DeleteRounded,
} from "@mui/icons-material";

import taskService from "../../services/taskService";
import projectService from "../../services/projectService";

import type {
  TaskResponse,
  TaskStatus,
  TaskPriority,
  TaskRequest,
} from "../../services/taskService";

import type { ProjectResponse } from "../../services/projectService";

// ==========================================
// INITIAL TASK
// ==========================================

const emptyTask: TaskRequest = {
  title: "",
  description: "",
  status: "TODO",
  priority: "MEDIUM",
  dueDate: null,
  startDate: null,
  projectId: null,
};

export default function Tasks() {
  // ==========================================
  // TASKS AND PROJECTS DATA
  // ==========================================

  const [tasks, setTasks] = useState<TaskResponse[]>([]);
  const [projects, setProjects] = useState<ProjectResponse[]>([]);

  // ==========================================
  // SEARCH AND FILTERS
  // ==========================================

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [searchParams, setSearchParams] = useSearchParams();
  const [projectFilter, setProjectFilter] = useState(
    () => searchParams.get("projectId") ?? "ALL"
  );

  // ==========================================
  // LOADING AND ERRORS
  // ==========================================

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [projectsError, setProjectsError] = useState("");

  // ==========================================
  // CREATE / UPDATE DIALOG
  // ==========================================

  const [openCreate, setOpenCreate] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState<number | null>(null);
  const [newTask, setNewTask] = useState<TaskRequest>({ ...emptyTask });
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");

  // ==========================================
  // DELETE DIALOG
  // ==========================================

  const [openDelete, setOpenDelete] = useState(false);
  const [deletingTaskId, setDeletingTaskId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  // ==========================================
  // READ - LOAD ALL TASKS
  // ==========================================

  const fetchTasks = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await taskService.getAll();
      setTasks(data);
    } catch (err) {
      console.error("Error loading tasks:", err);
      setError(
        "Unable to load tasks. Please check your connection and login."
      );
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // READ - LOAD ALL PROJECTS
  // ==========================================

  const fetchProjects = async () => {
    try {
      setProjectsError("");

      const data = await projectService.getAll();
      setProjects(data);
    } catch (err) {
      console.error("Error loading projects:", err);
      setProjectsError("Unable to load projects.");
    }
  };

  // ==========================================
  // LOAD DATA WHEN COMPONENT MOUNTS
  // ==========================================

  useEffect(() => {
    fetchTasks();
    fetchProjects();
  }, []);

  // ==========================================
  // CREATE - OPEN CREATION DIALOG
  // ==========================================

  const handleOpenCreate = () => {
    setEditingTaskId(null);
    setNewTask({ ...emptyTask });
    setCreateError("");
    setOpenCreate(true);
  };

  // ==========================================
  // UPDATE - OPEN EDIT DIALOG
  // ==========================================

  const handleEditClick = (task: TaskResponse) => {
    setEditingTaskId(task.id);

    setNewTask({
      title: task.title,
      description: task.description ?? "",
      status: task.status,
      priority: task.priority,
      dueDate: task.dueDate,
      startDate: task.startDate,  
      projectId: task.projectId,
    });

    setCreateError("");
    setOpenCreate(true);
  };

  // ==========================================
  // CLOSE CREATE / EDIT DIALOG
  // ==========================================

  const handleCloseCreate = () => {
    if (creating) return;

    setOpenCreate(false);
    setEditingTaskId(null);
    setNewTask({ ...emptyTask });
    setCreateError("");
  };

  // ==========================================
  // CREATE + UPDATE - SAVE TASK
  // ==========================================

  const handleSubmitTask = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    setCreateError("");

    if (!newTask.title.trim()) {
      setCreateError("Task title is required.");
      return;
    }

    setCreating(true);

    const taskData: TaskRequest = {
      ...newTask,
      title: newTask.title.trim(),
      description: newTask.description.trim(),
      projectId: newTask.projectId ?? null,
    };

    try {
      if (editingTaskId !== null) {
        const updatedTask = await taskService.update(
          editingTaskId,
          taskData
        );

        setTasks((previousTasks) =>
          previousTasks.map((task) =>
            task.id === editingTaskId ? updatedTask : task
          )
        );
      } else {
        const createdTask = await taskService.create(taskData);

        setTasks((previousTasks) => [
          createdTask,
          ...previousTasks,
        ]);
      }

      setOpenCreate(false);
      setEditingTaskId(null);
      setNewTask({ ...emptyTask });
      setCreateError("");
    } catch (err) {
      console.error("Error saving task:", err);

      setCreateError(
        editingTaskId !== null
          ? "Unable to update task. Please try again."
          : "Unable to create task. Please try again."
      );
    } finally {
      setCreating(false);
    }
  };

  // ==========================================
  // DELETE - OPEN CONFIRMATION DIALOG
  // ==========================================

  const handleDeleteClick = (id: number) => {
    setDeletingTaskId(id);
    setDeleteError("");
    setOpenDelete(true);
  };

  // ==========================================
  // DELETE - DELETE TASK
  // ==========================================

  const handleDeleteTask = async () => {
    if (deletingTaskId === null) return;

    setDeleting(true);
    setDeleteError("");

    try {
      await taskService.delete(deletingTaskId);

      setTasks((previousTasks) =>
        previousTasks.filter(
          (task) => task.id !== deletingTaskId
        )
      );

      setOpenDelete(false);
      setDeletingTaskId(null);
    } catch (err) {
      console.error("Error deleting task:", err);
      setDeleteError("Unable to delete task. Please try again.");
    } finally {
      setDeleting(false);
    }
  };

  // ==========================================
  // SEARCH + STATUS + PROJECT FILTERS
  // ==========================================

  const filteredTasks = tasks.filter((task) => {
    const searchValue = search.toLowerCase();

    const matchesSearch =
      task.title.toLowerCase().includes(searchValue) ||
      (task.description ?? "")
        .toLowerCase()
        .includes(searchValue);

    const matchesStatus =
      statusFilter === "ALL" || task.status === statusFilter;

    const matchesProject =
      projectFilter === "ALL" ||
      (projectFilter === "NO_PROJECT"
        ? task.projectId === null
        : task.projectId === Number(projectFilter));

    return matchesSearch && matchesStatus && matchesProject;
  });

  // ==========================================
  // PROJECT NAME
  // ==========================================

  const getProjectName = (projectId: number | null) => {
    if (projectId === null) return "No project";

    const project = projects.find(
      (project) => project.id === projectId
    );

    return project?.name ?? "Project unavailable";
  };

  // ==========================================
  // STATUS COLORS
  // ==========================================

  const getStatusColor = (status: TaskStatus) => {
    switch (status) {
      case "DONE":
        return "success";
      case "IN_PROGRESS":
        return "warning";
      default:
        return "default";
    }
  };

  // ==========================================
  // PRIORITY COLORS
  // ==========================================

  const getPriorityColor = (priority: TaskPriority) => {
    switch (priority) {
      case "HIGH":
        return "error";
      case "MEDIUM":
        return "warning";
      default:
        return "success";
    }
  };

  // ==========================================
  // RESET FILTERS
  // ==========================================

  const handleResetFilters = () => {
    setSearch("");
    setStatusFilter("ALL");
    setProjectFilter("ALL");
    setSearchParams({});
  };

  // ==========================================
  // UI
  // ==========================================

  return (
    <Box>
      {/* HEADER */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 2,
          mb: 4,
        }}
      >
        <Box>
          <Typography
            component="h1"
            variant="h4"
            sx={{ fontWeight: 700, mb: 1 }}
          >
            My Tasks
          </Typography>

          <Typography color="text.secondary">
            Manage and organize all your tasks in one place.
          </Typography>
        </Box>

        <Button
          variant="contained"
          startIcon={<AddRounded />}
          onClick={handleOpenCreate}
          sx={{
            backgroundColor: "#635BFF",
            borderRadius: 2,
            textTransform: "none",
            px: 3,
            py: 1.2,
            "&:hover": {
              backgroundColor: "#5148E5",
            },
          }}
        >
          Add New Task
        </Button>
      </Box>

      {/* SEARCH AND FILTERS */}
      <Card
        elevation={0}
        sx={{
          border: "1px solid #EAECF0",
          borderRadius: 3,
          mb: 3,
        }}
      >
        <CardContent
          sx={{
            display: "flex",
            gap: 2,
            flexWrap: "wrap",
          }}
        >
          {/* SEARCH */}
          <TextField
            placeholder="Search tasks..."
            size="small"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            sx={{ flex: 1, minWidth: 200 }}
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

          {/* STATUS FILTER */}
          <TextField
            select
            size="small"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            sx={{ width: 160 }}
            label="Status"
          >
            <MenuItem value="ALL">All Status</MenuItem>
            <MenuItem value="TODO">To Do</MenuItem>
            <MenuItem value="IN_PROGRESS">In Progress</MenuItem>
            <MenuItem value="DONE">Completed</MenuItem>
          </TextField>

          {/* PROJECT FILTER */}
          <TextField
            select
            size="small"
            value={projectFilter}
            onChange={(e) => {
              const value = e.target.value;
              setProjectFilter(value);

              setSearchParams((previous) => {
                const params = new URLSearchParams(previous);

                if (value === "ALL") {
                  params.delete("projectId");
                } else {
                  params.set("projectId", value);
                }

                return params;
              });
            }}
            sx={{ width: 200, minWidth: 160 }}
            label="Project"
          >
            <MenuItem value="ALL">All Projects</MenuItem>
            <MenuItem value="NO_PROJECT">No Project</MenuItem>

            {projects.map((project) => (
              <MenuItem
                key={project.id}
                value={String(project.id)}
              >
                {project.name}
              </MenuItem>
            ))}
          </TextField>

          {/* RESET FILTERS */}
          <Button
            variant="outlined"
            startIcon={<FilterListRounded />}
            onClick={handleResetFilters}
            sx={{
              borderColor: "#EAECF0",
              color: "#667085",
              textTransform: "none",
            }}
          >
            Reset Filters
          </Button>
        </CardContent>
      </Card>

      {/* PROJECTS LOADING ERROR */}
      {projectsError && (
        <Alert severity="warning" sx={{ mb: 2 }}>
          {projectsError} You can still manage tasks without assigning a project.
        </Alert>
      )}

      {/* TASKS LOADING */}
      {loading && (
        <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
          <CircularProgress sx={{ color: "#635BFF" }} />
        </Box>
      )}

      {/* TASKS ERROR */}
      {!loading && error && (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={fetchTasks}>
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      )}

      {/* TASKS LIST */}
      {!loading && !error && (
        <>
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ mb: 2 }}
          >
            Showing {filteredTasks.length} of {tasks.length} tasks
          </Typography>

          <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            {filteredTasks.map((task) => (
              <Card
                key={task.id}
                elevation={0}
                sx={{
                  border: "1px solid #EAECF0",
                  borderRadius: 3,
                  "&:hover": {
                    borderColor: "#C7C3FF",
                    boxShadow: "0 4px 12px rgba(16, 24, 40, 0.05)",
                  },
                }}
              >
                <CardContent
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 2,
                    flexWrap: "wrap",
                  }}
                >
                  {/* TASK INFORMATION */}
                  <Box sx={{ flex: 1, minWidth: 180 }}>
                    <Typography sx={{ fontWeight: 700, mb: 0.5 }}>
                      {task.title}
                    </Typography>

                    <Typography variant="body2" color="text.secondary">
                      {task.description || "No description"}
                    </Typography>

                    {/* ASSOCIATED PROJECT */}
                    <Typography
                      variant="caption"
                      sx={{
                        display: "block",
                        mt: 1,
                        color: "#635BFF",
                        fontWeight: 600,
                      }}
                    >
                      Project: {getProjectName(task.projectId)}
                    </Typography>

                    {/* DUE DATE */}
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{ display: "block", mt: 0.5 }}
                    >
                      Due date: {task.dueDate || "Not specified"}
                    </Typography>
                  </Box>

                  {/* STATUS + PRIORITY + ACTIONS */}
                  <Box
                    sx={{
                      display: "flex",
                      gap: 1,
                      alignItems: "center",
                      flexWrap: "wrap",
                    }}
                  >
                    <Chip
                      size="small"
                      label={task.status.replace("_", " ")}
                      color={getStatusColor(task.status)}
                    />

                    <Chip
                      size="small"
                      label={task.priority}
                      color={getPriorityColor(task.priority)}
                      variant="outlined"
                    />

                    <Tooltip title="Edit task">
                      <IconButton
                        color="primary"
                        onClick={() => handleEditClick(task)}
                        aria-label="Edit task"
                      >
                        <EditRounded />
                      </IconButton>
                    </Tooltip>

                    <Tooltip title="Delete task">
                      <IconButton
                        color="error"
                        onClick={() => handleDeleteClick(task.id)}
                        aria-label="Delete task"
                      >
                        <DeleteRounded />
                      </IconButton>
                    </Tooltip>
                  </Box>
                </CardContent>
              </Card>
            ))}

            {/* EMPTY STATE */}
            {filteredTasks.length === 0 && (
              <Card
                elevation={0}
                sx={{
                  border: "1px dashed #D0D5DD",
                  borderRadius: 3,
                }}
              >
                <CardContent sx={{ py: 5, textAlign: "center" }}>
                  <Typography
                    component="p"
                    sx={{ fontWeight: 600, mb: 1 }}
                  >
                    No tasks found
                  </Typography>

                  <Typography variant="body2" color="text.secondary">
                    Try changing your search or filters.
                  </Typography>
                </CardContent>
              </Card>
            )}
          </Box>
        </>
      )}

      {/* CREATE / EDIT DIALOG */}
      <Dialog
        open={openCreate}
        onClose={handleCloseCreate}
        fullWidth
        maxWidth="sm"
      >
        <Box component="form" onSubmit={handleSubmitTask}>
          <DialogTitle sx={{ fontWeight: 700 }}>
            {editingTaskId !== null ? "Edit Task" : "Create New Task"}
          </DialogTitle>

          <DialogContent>
            {createError && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {createError}
              </Alert>
            )}

            {/* TASK TITLE */}
            <TextField
              fullWidth
              label="Task title"
              value={newTask.title}
              onChange={(e) =>
                setNewTask({
                  ...newTask,
                  title: e.target.value,
                })
              }
              margin="normal"
              required
              slotProps={{
                htmlInput: { maxLength: 150 },
              }}
            />

            {/* DESCRIPTION */}
            <TextField
              fullWidth
              label="Description"
              value={newTask.description}
              onChange={(e) =>
                setNewTask({
                  ...newTask,
                  description: e.target.value,
                })
              }
              margin="normal"
              multiline
              rows={3}
              slotProps={{
                htmlInput: { maxLength: 2000 },
              }}
            />

            {/* PROJECT SELECTION */}
            <TextField
              fullWidth
              select
              label="Project"
              value={newTask.projectId ?? ""}
              onChange={(e) =>
                setNewTask({
                  ...newTask,
                  projectId: e.target.value
                    ? Number(e.target.value)
                    : null,
                })
              }
              margin="normal"
              helperText={
                projectsError ||
                "Select a project or leave this field empty."
              }
            >
              <MenuItem value="">No project</MenuItem>

              {projects.map((project) => (
                <MenuItem key={project.id} value={project.id}>
                  {project.name}
                </MenuItem>
              ))}
            </TextField>

            {/* STATUS */}
            <TextField
              fullWidth
              select
              label="Status"
              value={newTask.status}
              onChange={(e) =>
                setNewTask({
                  ...newTask,
                  status: e.target.value as TaskStatus,
                })
              }
              margin="normal"
            >
              <MenuItem value="TODO">To Do</MenuItem>
              <MenuItem value="IN_PROGRESS">In Progress</MenuItem>
              <MenuItem value="DONE">Completed</MenuItem>
            </TextField>

            {/* PRIORITY */}
            <TextField
              fullWidth
              select
              label="Priority"
              value={newTask.priority}
              onChange={(e) =>
                setNewTask({
                  ...newTask,
                  priority: e.target.value as TaskPriority,
                })
              }
              margin="normal"
            >
              <MenuItem value="LOW">Low</MenuItem>
              <MenuItem value="MEDIUM">Medium</MenuItem>
              <MenuItem value="HIGH">High</MenuItem>
            </TextField>

            {/* DUE DATE */}
            <TextField
              fullWidth
              type="date"
              label="Due date"
              value={newTask.dueDate ?? ""}
              onChange={(e) =>
                setNewTask({
                  ...newTask,
                  dueDate: e.target.value || null,
                })
              }
              margin="normal"
              slotProps={{
                inputLabel: { shrink: true },
              }}
            />
          </DialogContent>

          <DialogActions sx={{ px: 3, pb: 3 }}>
            <Button
              onClick={handleCloseCreate}
              color="inherit"
              disabled={creating}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              variant="contained"
              disabled={creating || !newTask.title.trim()}
              sx={{
                bgcolor: "#635BFF",
                "&:hover": {
                  bgcolor: "#5148E5",
                },
              }}
            >
              {creating
                ? "Saving..."
                : editingTaskId !== null
                  ? "Save Changes"
                  : "Create Task"}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* DELETE CONFIRMATION DIALOG */}
      <Dialog
        open={openDelete}
        onClose={() => {
          if (!deleting) {
            setOpenDelete(false);
            setDeletingTaskId(null);
          }
        }}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle sx={{ fontWeight: 700 }}>
          Delete Task?
        </DialogTitle>

        <DialogContent>
          <Typography color="text.secondary">
            Are you sure you want to delete this task? This action cannot be undone.
          </Typography>

          {deleteError && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {deleteError}
            </Alert>
          )}
        </DialogContent>

        <DialogActions sx={{ p: 2 }}>
          <Button
            onClick={() => {
              setOpenDelete(false);
              setDeletingTaskId(null);
              setDeleteError("");
            }}
            disabled={deleting}
            color="inherit"
          >
            Cancel
          </Button>

          <Button
            onClick={handleDeleteTask}
            color="error"
            variant="contained"
            disabled={deleting}
          >
            {deleting ? "Deleting..." : "Delete"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
