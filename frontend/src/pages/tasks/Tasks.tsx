
import { useEffect, useState, type FormEvent } from "react";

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

import type {
  TaskResponse,
  TaskStatus,
  TaskPriority,
  TaskRequest,
} from "../../services/taskService";

const emptyTask: TaskRequest = {
  title: "",
  description: "",
  status: "TODO",
  priority: "MEDIUM",
  dueDate: null,
};

export default function Tasks() {
  // Tasks data
  const [tasks, setTasks] = useState<TaskResponse[]>([]);

  // Search and filters
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  // Loading and errors
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Create / Update dialog
  const [openCreate, setOpenCreate] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState<number | null>(null);
  const [newTask, setNewTask] = useState<TaskRequest>({ ...emptyTask });
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");

  // Delete dialog
  const [openDelete, setOpenDelete] = useState(false);
  const [deletingTaskId, setDeletingTaskId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  // ==========================================
  // READ - Load all tasks
  // ==========================================

  const fetchTasks = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await taskService.getAll();
      setTasks(data);
    } catch (err) {
      console.error("Error loading tasks:", err);
      setError("Unable to load tasks. Please check your connection and login.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  // ==========================================
  // CREATE - Open creation dialog
  // ==========================================

  const handleOpenCreate = () => {
    setEditingTaskId(null);
    setNewTask({ ...emptyTask });
    setCreateError("");
    setOpenCreate(true);
  };

  // ==========================================
  // UPDATE - Open edit dialog
  // ==========================================

  const handleEditClick = (task: TaskResponse) => {
    setEditingTaskId(task.id);

    setNewTask({
      title: task.title,
      description: task.description ?? "",
      status: task.status,
      priority: task.priority,
      dueDate: task.dueDate,
    });

    setCreateError("");
    setOpenCreate(true);
  };

  // Close create / edit dialog
  const handleCloseCreate = () => {
    if (creating) return;

    setOpenCreate(false);
    setEditingTaskId(null);
    setNewTask({ ...emptyTask });
    setCreateError("");
  };

  // ==========================================
  // CREATE + UPDATE - Save task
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
    };

    try {
      if (editingTaskId !== null) {
        // UPDATE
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
        // CREATE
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
  // DELETE - Open confirmation dialog
  // ==========================================

  const handleDeleteClick = (id: number) => {
    setDeletingTaskId(id);
    setDeleteError("");
    setOpenDelete(true);
  };

  // ==========================================
  // DELETE - Delete task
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
  // SEARCH + FILTER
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

    return matchesSearch && matchesStatus;
  });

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

          <Button
            variant="outlined"
            startIcon={<FilterListRounded />}
            onClick={() => {
              setSearch("");
              setStatusFilter("ALL");
            }}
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

      {/* LOADING */}
      {loading && (
        <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
          <CircularProgress sx={{ color: "#635BFF" }} />
        </Box>
      )}

      {/* ERROR */}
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

                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{ display: "block", mt: 1 }}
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
                    Try changing your search or status filter.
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
          if (!deleting) setOpenDelete(false);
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
            onClick={() => setOpenDelete(false)}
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
