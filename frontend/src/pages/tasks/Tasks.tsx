
import { useEffect, useState, type FormEvent, type DragEvent } from "react";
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
  DragIndicatorRounded,
  CalendarTodayRounded,
  AssignmentTurnedInRounded,
  RadioButtonUncheckedRounded,
  AutorenewRounded,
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
  const [draggedTaskId, setDraggedTaskId] = useState<number | null>(null);
  const [movingTaskId, setMovingTaskId] = useState<number | null>(null);
  const [dragOverStatus, setDragOverStatus] = useState<TaskStatus | null>(null);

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
  // KANBAN - MOVE TASK BETWEEN COLUMNS
  // ==========================================

  const handleTaskDrop = async (
    event: DragEvent<HTMLDivElement>,
    nextStatus: TaskStatus
  ) => {
    event.preventDefault();
    setDragOverStatus(null);

    if (draggedTaskId === null) return;

    const task = tasks.find((item) => item.id === draggedTaskId);
    if (!task || task.status === nextStatus) {
      setDraggedTaskId(null);
      return;
    }

    setMovingTaskId(task.id);

    const taskData: TaskRequest = {
      title: task.title,
      description: task.description ?? "",
      status: nextStatus,
      priority: task.priority,
      startDate: task.startDate,
      dueDate: task.dueDate,
      projectId: task.projectId,
    };

    try {
      const updatedTask = await taskService.update(task.id, taskData);
      setTasks((previousTasks) =>
        previousTasks.map((item) => item.id === task.id ? updatedTask : item)
      );
    } catch (err) {
      console.error("Error moving task:", err);
      setError("Unable to update the task status. Please try again.");
    } finally {
      setMovingTaskId(null);
      setDraggedTaskId(null);
    }
  };

  // ==========================================
  // UI
  // ==========================================

  return (
    <Box sx={{ width: "100%", minWidth: 0 }}>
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
            borderRadius: 2,
            textTransform: "none",
            px: 3,
            py: 1.2,
          }}
        >
          Add New Task
        </Button>
      </Box>

      {/* SEARCH AND FILTERS */}
      <Card
        elevation={0}
        sx={{
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 3,
          bgcolor: "background.paper",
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
              borderColor: "divider",
              color: "text.secondary",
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

      {/* KANBAN BOARD */}
      {!loading && !error && (
        <>
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 1,
              mb: 2,
            }}
          >
            <Typography variant="body2" color="text.secondary">
              Showing {filteredTasks.length} of {tasks.length} tasks
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Drag a task to change its status
            </Typography>
          </Box>

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                md: "repeat(3, minmax(260px, 1fr))",
              },
              gap: 2,
              alignItems: "start",
              overflowX: { xs: "visible", md: "auto" },
            }}
          >
            {([
              {
                status: "TODO" as TaskStatus,
                title: "To Do",
                subtitle: "Ready to be started",
                icon: <RadioButtonUncheckedRounded />,
                color: "#8B8FA3",
              },
              {
                status: "IN_PROGRESS" as TaskStatus,
                title: "In Progress",
                subtitle: "Currently being worked on",
                icon: <AutorenewRounded />,
                color: "#D69A36",
              },
              {
                status: "DONE" as TaskStatus,
                title: "Done",
                subtitle: "Completed tasks",
                icon: <AssignmentTurnedInRounded />,
                color: "#16A36A",
              },
            ]).map((column) => {
              const columnTasks = filteredTasks.filter(
                (task) => task.status === column.status
              );

              return (
                <Box
                  key={column.status}
                  onDragOver={(event) => {
                    event.preventDefault();
                    setDragOverStatus(column.status);
                  }}
                  onDragLeave={(event) => {
                    if (!event.currentTarget.contains(event.relatedTarget as Node)) {
                      setDragOverStatus(null);
                    }
                  }}
                  onDrop={(event) => handleTaskDrop(event, column.status)}
                  sx={{
                    minWidth: 0,
                    minHeight: 300,
                    p: 1.5,
                    borderRadius: 3,
                    bgcolor: dragOverStatus === column.status
                      ? "action.selected"
                      : "background.default",
                    border: "1px solid",
                    borderColor: dragOverStatus === column.status
                      ? "primary.main"
                      : "divider",
                    transition: "background-color 0.2s, border-color 0.2s",
                  }}
                >
                  {/* COLUMN HEADER */}
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      mb: 1.8,
                      px: 0.5,
                    }}
                  >
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <Box sx={{ color: column.color, display: "flex" }}>
                        {column.icon}
                      </Box>
                      <Box>
                        <Typography sx={{ fontWeight: 700, fontSize: 14 }}>
                          {column.title}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {column.subtitle}
                        </Typography>
                      </Box>
                    </Box>

                    <Chip
                      size="small"
                      label={columnTasks.length}
                      sx={{
                        height: 24,
                        minWidth: 28,
                        fontWeight: 700,
                        bgcolor: "action.selected",
                        color: "text.secondary",
                      }}
                    />
                  </Box>

                  {/* TASK CARDS */}
                  <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
                    {columnTasks.map((task) => (
                      <Card
                        key={task.id}
                        draggable={movingTaskId !== task.id}
                        onDragStart={() => setDraggedTaskId(task.id)}
                        onDragEnd={() => {
                          setDraggedTaskId(null);
                          setDragOverStatus(null);
                        }}
                        elevation={0}
                        sx={{
                          bgcolor: "background.paper",
                          border: "1px solid",
                          borderColor: "divider",
                          borderRadius: 2.5,
                          cursor: "grab",
                          opacity: draggedTaskId === task.id ? 0.45 : 1,
                          transition: "all 0.18s ease",
                          "&:hover": {
                            borderColor: "primary.light",
                            transform: "translateY(-2px)",
                            boxShadow: (theme) =>
                              theme.palette.mode === "dark"
                                ? "0 8px 22px rgba(0,0,0,0.22)"
                                : "0 8px 22px rgba(31,35,45,0.07)",
                          },
                          "&:active": { cursor: "grabbing" },
                        }}
                      >
                        <CardContent sx={{ p: 2, "&:last-child": { pb: 2 } }}>
                          <Box
                            sx={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "flex-start",
                              gap: 1,
                              mb: 1.2,
                            }}
                          >
                            <Chip
                              size="small"
                              label={task.priority}
                              color={getPriorityColor(task.priority)}
                              variant="outlined"
                              sx={{ height: 23, fontSize: 10, fontWeight: 700 }}
                            />
                            <Tooltip title="Drag to move task">
                              <DragIndicatorRounded
                                sx={{ color: "text.disabled", fontSize: 19 }}
                              />
                            </Tooltip>
                          </Box>

                          <Typography
                            sx={{
                              fontWeight: 700,
                              fontSize: 14,
                              lineHeight: 1.45,
                              overflowWrap: "anywhere",
                              mb: 0.8,
                            }}
                          >
                            {task.title}
                          </Typography>

                          {task.description && (
                            <Typography
                              variant="body2"
                              color="text.secondary"
                              sx={{
                                fontSize: 12,
                                lineHeight: 1.55,
                                mb: 1.5,
                                display: "-webkit-box",
                                WebkitLineClamp: 3,
                                WebkitBoxOrient: "vertical",
                                overflow: "hidden",
                              }}
                            >
                              {task.description}
                            </Typography>
                          )}

                          <Typography
                            variant="caption"
                            sx={{
                              display: "block",
                              color: "primary.main",
                              fontWeight: 600,
                              mb: 1.2,
                            }}
                          >
                            {getProjectName(task.projectId)}
                          </Typography>

                          {task.dueDate && (
                            <Box
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 0.6,
                                color: "text.secondary",
                                mb: 1.2,
                              }}
                            >
                              <CalendarTodayRounded sx={{ fontSize: 13 }} />
                              <Typography variant="caption" sx={{ fontSize: 13 }}>
                                {task.dueDate}
                              </Typography>
                            </Box>
                          )}

                          <Box
                            sx={{
                              display: "flex",
                              justifyContent: "flex-end",
                              alignItems: "center",
                              borderTop: 1,
                              borderColor: "divider",
                              pt: 0.8,
                              mt: 0.5,
                            }}
                          >
                            {movingTaskId === task.id && (
                              <CircularProgress size={16} sx={{ mr: "auto" }} />
                            )}
                            <Tooltip title="Edit task">
                              <IconButton
                                size="small"
                                color="primary"
                                onClick={() => handleEditClick(task)}
                                aria-label="Edit task"
                              >
                                <EditRounded fontSize="small" />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Delete task">
                              <IconButton
                                size="small"
                                color="error"
                                onClick={() => handleDeleteClick(task.id)}
                                aria-label="Delete task"
                              >
                                <DeleteRounded fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </Box>
                        </CardContent>
                      </Card>
                    ))}

                    {columnTasks.length === 0 && (
                      <Box
                        sx={{
                          minHeight: 110,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          textAlign: "center",
                          border: "1px dashed",
                          borderColor: "divider",
                          borderRadius: 2.5,
                          px: 2,
                        }}
                      >
                        <Typography variant="caption" color="text.secondary">
                          {dragOverStatus === column.status
                            ? "Drop task here"
                            : "No tasks in this column"}
                        </Typography>
                      </Box>
                    )}
                  </Box>
                </Box>
              );
            })}
          </Box>

          {filteredTasks.length === 0 && (
            <Alert severity="info" sx={{ mt: 2 }}>
              No tasks match your search or filters. Try changing your filters
              or create a new task.
            </Alert>
          )}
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
                borderRadius: 2,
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
