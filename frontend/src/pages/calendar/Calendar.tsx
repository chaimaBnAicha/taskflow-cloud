import { useEffect, useMemo, useState, type FormEvent } from "react";

import {
  Alert,
  Box,
  Button,
  ButtonBase,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";

import {
  ChevronLeftRounded,
  ChevronRightRounded,
  TodayRounded,
  EventRounded,
  CalendarMonthRounded,
  AddRounded,
} from "@mui/icons-material";

import { getCalendarTasks } from "../../services/calendarService";
import taskService from "../../services/taskService";

import type { CalendarTask } from "../../types/calendar";
import type {
  TaskRequest,
  TaskPriority,
} from "../../services/taskService";

type CalendarView = "month" | "week" | "day";

const priorityColors: Record<string, string> = {
  HIGH: "#F04438",
  MEDIUM: "#F79009",
  LOW: "#12B76A",
};

const statusLabels: Record<string, string> = {
  TODO: "To do",
  IN_PROGRESS: "In progress",
  COMPLETED: "Completed",
  DONE: "Done",
};

const formatDate = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const normalizeDate = (value?: string | null): string | null => {
  if (!value) return null;
  return String(value).slice(0, 10);
};

const formatDisplayDate = (value?: string | null): string => {
  const normalized = normalizeDate(value);

  if (!normalized) return "Not specified";

  const date = new Date(`${normalized}T00:00:00`);

  if (Number.isNaN(date.getTime())) return normalized;

  return date.toLocaleDateString("en-US", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const startOfWeek = (date: Date): Date => {
  const result = new Date(date);
  const day = (result.getDay() + 6) % 7;

  result.setDate(result.getDate() - day);
  result.setHours(0, 0, 0, 0);

  return result;
};

const addDays = (date: Date, amount: number): Date => {
  const result = new Date(date);
  result.setDate(result.getDate() + amount);
  return result;
};

const getMonthLabel = (date: Date): string =>
  date.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

const emptyTask = (date: string): TaskRequest => ({
  title: "",
  description: "",
  status: "TODO",
  priority: "MEDIUM",
  startDate: date,
  dueDate: null,
  projectId: null,
});

export default function Calendar() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState<CalendarView>("month");

  const [tasks, setTasks] = useState<CalendarTask[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [selectedTask, setSelectedTask] =
    useState<CalendarTask | null>(null);

  // CREATE TASK
  const [openCreate, setOpenCreate] = useState(false);
  const [selectedDate, setSelectedDate] = useState("");
  const [newTask, setNewTask] = useState<TaskRequest>(
    emptyTask(formatDate(new Date()))
  );
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  // EDIT TASK
  const [openEdit, setOpenEdit] = useState(false);
  const [editTask, setEditTask] = useState<TaskRequest | null>(null);
  const [editing, setEditing] = useState(false);
  const [editError, setEditError] = useState("");

  // Calculate visible calendar dates
  const visibleDates = useMemo(() => {
    if (view === "day") {
      return [new Date(currentDate)];
    }

    if (view === "week") {
      const firstDay = startOfWeek(currentDate);

      return Array.from({ length: 7 }, (_, index) =>
        addDays(firstDay, index)
      );
    }

    const firstDay = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth(),
      1
    );

    const lastDay = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth() + 1,
      0
    );

    const calendarStart = startOfWeek(firstDay);
    const calendarEnd = addDays(startOfWeek(lastDay), 6);

    const dates: Date[] = [];

    for (
      let date = calendarStart;
      date <= calendarEnd;
      date = addDays(date, 1)
    ) {
      dates.push(date);
    }

    return dates;
  }, [currentDate, view]);

  const rangeStart = formatDate(visibleDates[0]);

  const rangeEnd = formatDate(
    visibleDates[visibleDates.length - 1]
  );

  // Load calendar tasks
  useEffect(() => {
    let cancelled = false;

    const loadTasks = async () => {
      try {
        setLoading(true);
        setError("");

        const result = await getCalendarTasks(
          rangeStart,
          rangeEnd
        );

        if (!cancelled) {
          if (Array.isArray(result)) {
            setTasks(result);
          } else {
            setTasks([]);
            setError("The API response is not a valid task list.");
          }
        }
      } catch (err: unknown) {
        console.error("Calendar error:", err);

        if (!cancelled) {
          setTasks([]);
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load calendar tasks."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadTasks();

    return () => {
      cancelled = true;
    };
  }, [rangeStart, rangeEnd, refreshKey]);

  // Open creation dialog for a selected date
  const handleOpenCreate = (date: Date) => {
    const dateString = formatDate(date);

    setSelectedDate(dateString);
    setNewTask(emptyTask(dateString));
    setCreateError("");
    setOpenCreate(true);
  };

  // Close creation dialog
  const handleCloseCreate = () => {
    if (creating) return;

    setOpenCreate(false);
    setCreateError("");
  };

  // Update form fields
  const handleTaskChange = (
    field: keyof TaskRequest,
    value: string | null | number
  ) => {
    setNewTask((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  // Save new task
  const handleCreateTask = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    setCreateError("");

    if (!newTask.title.trim()) {
      setCreateError("Task title is required.");
      return;
    }

    if (
      newTask.dueDate &&
      newTask.startDate &&
      newTask.dueDate < newTask.startDate
    ) {
      setCreateError(
        "Due date cannot be earlier than the start date."
      );
      return;
    }

    setCreating(true);

    const taskData: TaskRequest = {
      ...newTask,
      title: newTask.title.trim(),
      description: newTask.description.trim(),
      startDate: selectedDate,
      projectId: null,
    };

    try {
      await taskService.create(taskData);

      setOpenCreate(false);
      setCreateError("");

      // Reload calendar from backend
      setRefreshKey((previous) => previous + 1);
    } catch (err) {
      console.error("Task creation error:", err);

      setCreateError(
        "Unable to create task. Please check your connection and try again."
      );
    } finally {
      setCreating(false);
    }
  };

  // Open edit dialog with the selected task's current values
  const handleOpenEdit = () => {
    if (!selectedTask) return;

    setEditError("");
    setEditTask({
      title: selectedTask.title ?? "",
      description: selectedTask.description ?? "",
      status:
        selectedTask.status === "COMPLETED"
          ? "DONE"
          : (selectedTask.status as TaskRequest["status"]),
      priority: selectedTask.priority as TaskPriority,
      startDate: normalizeDate(selectedTask.startDate),
      dueDate: normalizeDate(selectedTask.dueDate),
      projectId: selectedTask.project?.id ?? null,
    });

    setOpenEdit(true);
  };

  const handleCloseEdit = () => {
    if (editing) return;
    setOpenEdit(false);
    setEditError("");
    setEditTask(null);
  };

  const handleEditTaskChange = <K extends keyof TaskRequest>(
    field: K,
    value: TaskRequest[K]
  ) => {
    setEditTask((previous) =>
      previous ? { ...previous, [field]: value } : previous
    );
  };

  // Save task modifications
  const handleSaveEdit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedTask || !editTask) return;

    setEditError("");

    if (!editTask.title.trim()) {
      setEditError("Task title is required.");
      return;
    }

    if (
      editTask.startDate &&
      editTask.dueDate &&
      editTask.dueDate < editTask.startDate
    ) {
      setEditError("Due date cannot be earlier than the start date.");
      return;
    }

    setEditing(true);

    const taskData: TaskRequest = {
      ...editTask,
      title: editTask.title.trim(),
      description: editTask.description?.trim() ?? "",
      startDate: editTask.startDate || null,
      dueDate: editTask.dueDate || null,
    };

    try {
      await taskService.update(selectedTask.id, taskData);
      setOpenEdit(false);
      setEditTask(null);
      setSelectedTask(null);
      setEditError("");
      setRefreshKey((previous) => previous + 1);
    } catch (err) {
      console.error("Task update error:", err);
      setEditError(
        err instanceof Error
          ? err.message
          : "Unable to update task. Please try again."
      );
    } finally {
      setEditing(false);
    }
  };

  // Navigation
  const goToPrevious = () => {
    if (view === "month") {
      setCurrentDate(
        new Date(
          currentDate.getFullYear(),
          currentDate.getMonth() - 1,
          1
        )
      );
    } else if (view === "week") {
      setCurrentDate(addDays(currentDate, -7));
    } else {
      setCurrentDate(addDays(currentDate, -1));
    }
  };

  const goToNext = () => {
    if (view === "month") {
      setCurrentDate(
        new Date(
          currentDate.getFullYear(),
          currentDate.getMonth() + 1,
          1
        )
      );
    } else if (view === "week") {
      setCurrentDate(addDays(currentDate, 7));
    } else {
      setCurrentDate(addDays(currentDate, 1));
    }
  };

  // Get tasks displayed on a particular date
  const getTasksForDate = (date: Date): CalendarTask[] => {
    const dateString = formatDate(date);

    return tasks.filter((task) => {
      const startDate = normalizeDate(task.startDate);
      const dueDate = normalizeDate(task.dueDate);

      if (startDate && dueDate) {
        return (
          dateString >= startDate &&
          dateString <= dueDate
        );
      }

      if (startDate) return dateString === startDate;
      if (dueDate) return dateString === dueDate;

      return false;
    });
  };

  const isCurrentMonth = (date: Date) =>
    date.getMonth() === currentDate.getMonth() &&
    date.getFullYear() === currentDate.getFullYear();

  const isToday = (date: Date) =>
    formatDate(date) === formatDate(new Date());

  const getPriorityColor = (priority: string) =>
    priorityColors[priority] || "#635BFF";

  const heading =
    view === "month"
      ? getMonthLabel(currentDate)
      : view === "week"
        ? `Week of ${visibleDates[0].toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          })}`
        : currentDate.toLocaleDateString("en-US", {
            weekday: "long",
            month: "long",
            day: "numeric",
            year: "numeric",
          });

  return (
    <Box
      sx={{
        p: { xs: 1.5, sm: 2, md: 3 },
        bgcolor: "background.default",
        color: "text.primary",
        minHeight: "100%",
        width: "100%",
      }}
    >
      {/* HEADER */}
      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={2}
        sx={{
          mb: { xs: 2.5, md: 3 },
          justifyContent: "space-between",
          alignItems: { xs: "flex-start", sm: "center" },
        }}>
        <Box>
          <Typography variant="h4" color="text.primary" sx={{ fontWeight: 750, letterSpacing: "-0.04em" }}>
            Calendar
          </Typography>

          <Typography color="text.secondary" sx={{ mt: 0.5 }}>
            Organize your tasks and deadlines.
          </Typography>
        </Box>

        <Stack
          direction="row"
          spacing={1}
          sx={{ flexWrap: "wrap", gap: 1 }}>
          <Button
            variant="outlined"
            startIcon={<TodayRounded />}
            onClick={() => setCurrentDate(new Date())}
            sx={{ textTransform: "none", borderRadius: 2, px: 1.8, fontWeight: 650 }}
          >
            Today
          </Button>

          {(["month", "week", "day"] as CalendarView[]).map(
            (item) => (
              <Button
                key={item}
                variant={view === item ? "contained" : "outlined"}
                onClick={() => setView(item)}
                sx={{
                  textTransform: "capitalize",
                  borderRadius: 2,
                  boxShadow: "none",
                  px: 1.8,
                  fontWeight: 650,
                }}
              >
                {item}
              </Button>
            )
          )}
        </Stack>
      </Stack>

      {/* CALENDAR */}
      <Card
        sx={{
          borderRadius: 3,
          border: 1,
          borderColor: "divider",
          bgcolor: "background.paper",
          boxShadow: "0 1px 2px rgba(16, 24, 40, 0.03)",
        }}
      >
        <CardContent sx={{ p: { xs: 1.5, sm: 2, md: 2.5 }, "&:last-child": { pb: { xs: 1.5, sm: 2, md: 2.5 } } }}>
          {/* NAVIGATION */}
          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={2}
            sx={{
              mb: 3,
              justifyContent: "space-between",
              alignItems: { xs: "flex-start", sm: "center" },
            }}>
            <Stack
              direction="row"
              spacing={1}
              sx={{ alignItems: "center" }}>
              <IconButton
                onClick={goToPrevious}
                aria-label="Previous period"
              >
                <ChevronLeftRounded />
              </IconButton>

              <IconButton
                onClick={goToNext}
                aria-label="Next period"
              >
                <ChevronRightRounded />
              </IconButton>

              <Typography variant="h6" sx={{ fontWeight: 750, letterSpacing: "-0.025em" }}>
                {heading}
              </Typography>
            </Stack>

            <Chip
              icon={<EventRounded />}
              label={`${tasks.length} tasks`}
              sx={{
                bgcolor: "action.selected",
                color: "primary.main",
                fontWeight: 700,
                borderRadius: 2,
              }}
            />
          </Stack>

          {/* PRIORITY LEGEND */}
          <Stack
            direction="row"
            spacing={2}
            sx={{
              mb: 3,
              flexWrap: "wrap",
              alignItems: "center",
            }}>
            {[
              { label: "High", color: priorityColors.HIGH },
              { label: "Medium", color: priorityColors.MEDIUM },
              { label: "Low", color: priorityColors.LOW },
            ].map((item) => (
              <Stack
                key={item.label}
                direction="row"
                spacing={0.8}

               sx={{ alignItems: "center" }}>
                <Box
                  sx={{
                    width: 10,
                    height: 10,
                    borderRadius: "50%",
                    backgroundColor: item.color,
                  }}
                />
                <Typography variant="caption" color="text.secondary">
                  {item.label}
                </Typography>
              </Stack>
            ))}
          </Stack>

          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ display: "block", mb: 2 }}>
            Click on a date to create a new task.
          </Typography>

          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          {loading ? (
            <Box
              sx={{
                display: "flex",
                justifyContent: "center",
                py: 8,
              }}
            >
              <CircularProgress />
            </Box>
          ) : (
            <>
              {/* MONTH VIEW */}
              {view === "month" && (
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
                    gap: { xs: 0.5, sm: 1 },
                  }}
                >
                  {[
                    "Mon",
                    "Tue",
                    "Wed",
                    "Thu",
                    "Fri",
                    "Sat",
                    "Sun",
                  ].map((day) => (
                    <Typography
                      key={day}

                      color="text.secondary"
                      sx={{
                        py: 1,
                        textAlign: "center",
                        fontSize: { xs: 11, sm: 14 },
                       fontWeight: 700, }}>
                      {day}
                    </Typography>
                  ))}

                  {visibleDates.map((date) => {
                    const dayTasks = getTasksForDate(date);

                    return (
                      <Box
                        key={formatDate(date)}
                        onClick={() => handleOpenCreate(date)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(event) => {
                          if (
                            event.key === "Enter" ||
                            event.key === " "
                          ) {
                            event.preventDefault();
                            handleOpenCreate(date);
                          }
                        }}
                        sx={{
                          minHeight: { xs: 92, sm: 116, md: 132 },
                          minWidth: 0,
                          p: { xs: 0.65, sm: 1 },
                          border: 1,
                          borderColor: isToday(date) ? "primary.main" : "divider",
                          borderRadius: 2.5,
                          bgcolor: isToday(date) ? "action.selected" : "background.paper",
                          opacity: isCurrentMonth(date) ? 1 : 0.42,
                          overflow: "hidden",
                          cursor: "pointer",
                          transition: "border-color 0.18s ease, background-color 0.18s ease, transform 0.18s ease",
                          "&:hover": {
                            borderColor: "primary.main",
                            bgcolor: "action.hover",
                            transform: "translateY(-1px)",
                          },
                        }}
                      >
                        <Stack
                          direction="row"


                          sx={{ mb: 1 , alignItems: "center",  justifyContent: "space-between", }}>
                          <Typography

                            color={isToday(date) ? "primary.main" : "text.primary"}
                            sx={{ fontSize: { xs: 12, sm: 14 }, fontWeight: isToday(date) ? 800 : 600 }}>
                            {date.getDate()}
                          </Typography>

                          <AddRounded
                            sx={{
                              fontSize: 16,
                              color: "text.disabled",
                            }}
                          />
                        </Stack>

                        <Stack spacing={0.5}>
                          {dayTasks.slice(0, 3).map((task) => {
                            const color = getPriorityColor(task.priority);

                            return (
                              <ButtonBase
                                key={`${task.id}-${formatDate(date)}`}
                                onClick={(event) => {
                                  event.stopPropagation();
                                  setSelectedTask(task);
                                }}
                                sx={{
                                  display: "block",
                                  width: "100%",
                                  minWidth: 0,
                                  textAlign: "left",
                                  p: { xs: 0.45, sm: 0.65 },
                                  borderRadius: 1.5,
                                  bgcolor: `${color}18`,
                                  borderLeft: `3px solid ${color}`,
                                  overflow: "hidden",
                                  transition: "background-color 0.15s ease",
                                  "&:hover": {
                                    bgcolor: `${color}2B`,
                                  },
                                }}
                              >
                                <Typography
                                  variant="caption"

                                  sx={{
                                    display: "block",
                                    overflow: "hidden",
                                    textOverflow: "ellipsis",
                                    whiteSpace: "nowrap",
                                    width: "100%",
                                    fontSize: { xs: 9, sm: 11 },
                                   fontWeight: 700, }}>
                                  {task.title}
                                </Typography>
                              </ButtonBase>
                            );
                          })}

                          {dayTasks.length > 3 && (
                            <Typography
                              variant="caption"
                              color="text.secondary"
                              sx={{ fontSize: { xs: 9, sm: 11 } }}>
                              +{dayTasks.length - 3} more
                            </Typography>
                          )}
                        </Stack>
                      </Box>
                    );
                  })}
                </Box>
              )}

              {/* WEEK AND DAY VIEW */}
              {view !== "month" && (
                <Stack spacing={2}>
                  {visibleDates.map((date) => {
                    const dayTasks = getTasksForDate(date);

                    return (
                      <Box
                        key={formatDate(date)}
                        sx={{
                          p: { xs: 1.5, md: 2 },
                          border: 1,
                          borderColor: isToday(date) ? "primary.main" : "divider",
                          borderRadius: 2.5,
                          bgcolor: isToday(date) ? "action.selected" : "background.paper",
                        }}
                      >
                        <Stack
                          direction="row"


                          sx={{ mb: 2 , alignItems: "center",  justifyContent: "space-between", }}>
                          <Typography  sx={{ fontWeight: 800 }}>
                            {date.toLocaleDateString("en-US", {
                              weekday: "long",
                              month: "long",
                              day: "numeric",
                            })}

                            {isToday(date) && (
                              <Chip
                                label="Today"
                                size="small"
                                sx={{ ml: 1, color: "primary.main", bgcolor: "action.selected" }}
                              />
                            )}
                          </Typography>

                          <Button
                            size="small"
                            startIcon={<AddRounded />}
                            onClick={() => handleOpenCreate(date)}
                            sx={{ textTransform: "none" }}
                          >
                            Add task
                          </Button>
                        </Stack>

                        {dayTasks.length === 0 ? (
                          <Typography
                            color="text.secondary"
                            variant="body2">
                            No tasks scheduled for this day.
                          </Typography>
                        ) : (
                          <Stack spacing={1}>
                            {dayTasks.map((task) => {
                              const color = getPriorityColor(task.priority);

                              return (
                                <Card
                                  key={task.id}
                                  variant="outlined"
                                  sx={{
                                    borderRadius: 2.5,
                                    borderColor: "divider",
                                    borderLeft: `4px solid ${color}`,
                                    bgcolor: "background.paper",
                                    transition: "box-shadow 0.18s ease, transform 0.18s ease",
                                    "&:hover": {
                                      boxShadow: 1,
                                      transform: "translateY(-1px)",
                                    },
                                  }}
                                >
                                  <ButtonBase
                                    onClick={() => setSelectedTask(task)}
                                    sx={{
                                      display: "block",
                                      width: "100%",
                                      textAlign: "left",
                                    }}
                                  >
                                    <CardContent
                                      sx={{
                                        width: "100%",
                                        "&:last-child": { pb: 2 },
                                      }}
                                    >
                                      <Stack
                                        direction={{
                                          xs: "column",
                                          sm: "row",
                                        }}
                                        spacing={1}
                                        sx={{
                                          justifyContent: "space-between",
                                          alignItems: {
                                            xs: "flex-start",
                                            sm: "center",
                                          },
                                        }}>
                                        <Box sx={{ minWidth: 0 }}>
                                          <Typography  sx={{ fontWeight: 700 }}>
                                            {task.title}
                                          </Typography>

                                          <Typography
                                            variant="body2"
                                            color="text.secondary">
                                            {task.description ||
                                              "No description"}
                                          </Typography>

                                          {task.project && (
                                            <Typography
                                              variant="caption"
                                              color="text.secondary">
                                              Project: {task.project.name}
                                            </Typography>
                                          )}
                                        </Box>

                                        <Stack
                                          direction="row"
                                          spacing={1}
                                          sx={{
                                            alignItems: "center",
                                            flexWrap: "wrap",
                                          }}>
                                          <Chip
                                            size="small"
                                            label={
                                              statusLabels[task.status] ||
                                              task.status
                                            }
                                          />

                                          <Chip
                                            size="small"
                                            label={task.priority}
                                            sx={{
                                              color,
                                              fontWeight: 700,
                                            }}
                                          />
                                        </Stack>
                                      </Stack>
                                    </CardContent>
                                  </ButtonBase>
                                </Card>
                              );
                            })}
                          </Stack>
                        )}
                      </Box>
                    );
                  })}
                </Stack>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* CREATE TASK DIALOG */}
      <Dialog
        open={openCreate}
        onClose={handleCloseCreate}
        fullWidth
        maxWidth="sm"
      >
        <Box component="form" onSubmit={handleCreateTask}>
          <DialogTitle sx={{ fontWeight: 800 }}>
            Create New Task
          </DialogTitle>

          <DialogContent>
            <Typography color="text.secondary" sx={{ mb: 2 }}>
              Selected date: {formatDisplayDate(selectedDate)}
            </Typography>

            {createError && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {createError}
              </Alert>
            )}

            <TextField
              fullWidth
              label="Task title"
              value={newTask.title}
              onChange={(event) =>
                handleTaskChange("title", event.target.value)
              }
              margin="normal"
              required
              slotProps={{ htmlInput: { maxLength: 150 } }}
            />

            <TextField
              fullWidth
              label="Description"
              value={newTask.description}
              onChange={(event) =>
                handleTaskChange("description", event.target.value)
              }
              margin="normal"
              multiline
              rows={3}
              slotProps={{
                htmlInput: { minLength: 0, maxLength: 2000 },
              }}
            />

            <TextField
              fullWidth
              select
              label="Priority"
              value={newTask.priority}
              onChange={(event) =>
                handleTaskChange(
                  "priority",
                  event.target.value as TaskPriority
                )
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
              label="Start date"
              value={newTask.startDate ?? ""}
              onChange={(event) =>
                handleTaskChange(
                  "startDate",
                  event.target.value || null
                )
              }
              margin="normal"
              disabled
              slotProps={{
                inputLabel: { shrink: true },
              }}
            />

            <TextField
              fullWidth
              type="date"
              label="Due date"
              value={newTask.dueDate ?? ""}
              onChange={(event) =>
                handleTaskChange(
                  "dueDate",
                  event.target.value || null
                )
              }
              margin="normal"
              slotProps={{
                inputLabel: { shrink: true },
                htmlInput: {
                  min: selectedDate,
                },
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
              startIcon={<AddRounded />}
              disabled={creating || !newTask.title.trim()}
              sx={{
                bgcolor: "primary.main",
                "&:hover": { bgcolor: "primary.dark" },
              }}
            >
              {creating ? "Saving..." : "Create Task"}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* EDIT TASK DIALOG */}
      <Dialog
        open={openEdit}
        onClose={handleCloseEdit}
        fullWidth
        maxWidth="sm"
      >
        <Box component="form" onSubmit={handleSaveEdit}>
          <DialogTitle sx={{ fontWeight: 800 }}>Edit Task</DialogTitle>

          <DialogContent>
            {editError && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {editError}
              </Alert>
            )}

            {editTask && (
              <>
                <TextField
                  fullWidth
                  label="Task title"
                  value={editTask.title}
                  onChange={(event) =>
                    handleEditTaskChange("title", event.target.value)
                  }
                  margin="normal"
                  required
                  slotProps={{ htmlInput: { maxLength: 150 } }}
                />

                <TextField
                  fullWidth
                  label="Description"
                  value={editTask.description ?? ""}
                  onChange={(event) =>
                    handleEditTaskChange("description", event.target.value)
                  }
                  margin="normal"
                  multiline
                  rows={3}
                  slotProps={{
                    htmlInput: { minRows: 3, maxRows: 6, maxLength: 2000 },
                  }}
                />

                <TextField
                  fullWidth
                  select
                  label="Status"
                  value={editTask.status}
                  onChange={(event) =>
                    handleEditTaskChange(
                      "status",
                      event.target.value as TaskRequest["status"]
                    )
                  }
                  margin="normal"
                >
                  <MenuItem value="TODO">To do</MenuItem>
                  <MenuItem value="IN_PROGRESS">In progress</MenuItem>
                  <MenuItem value="DONE">Done</MenuItem>
                </TextField>

                <TextField
                  fullWidth
                  select
                  label="Priority"
                  value={editTask.priority}
                  onChange={(event) =>
                    handleEditTaskChange(
                      "priority",
                      event.target.value as TaskPriority
                    )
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
                  label="Start date"
                  value={editTask.startDate ?? ""}
                  onChange={(event) =>
                    handleEditTaskChange(
                      "startDate",
                      event.target.value || null
                    )
                  }
                  margin="normal"
                  slotProps={{
                    inputLabel: { shrink: true },
                  }}
                />

                <TextField
                  fullWidth
                  type="date"
                  label="Due date"
                  value={editTask.dueDate ?? ""}
                  onChange={(event) =>
                    handleEditTaskChange(
                      "dueDate",
                      event.target.value || null
                    )
                  }
                  margin="normal"
                  slotProps={{
                    inputLabel: { shrink: true },
                    htmlInput: {
                      min: editTask.startDate ?? undefined,
                    },
                  }}
                />
              </>
            )}
          </DialogContent>

          <DialogActions sx={{ px: 3, pb: 3 }}>
            <Button
              onClick={handleCloseEdit}
              color="inherit"
              disabled={editing}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              variant="contained"
              disabled={editing || !editTask?.title.trim()}
              sx={{
                bgcolor: "primary.main",
                "&:hover": { bgcolor: "primary.dark" },
              }}
            >
              {editing ? "Saving..." : "Save changes"}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* TASK DETAILS */}
      <Dialog
        open={Boolean(selectedTask)}
        onClose={() => setSelectedTask(null)}
        fullWidth
        maxWidth="sm"
      >
        {selectedTask && (
          <>
            <DialogTitle>
              <Stack
                direction="row"
                spacing={1}
                sx={{ alignItems: "center" }}>
                <CalendarMonthRounded color="primary" />
                <Typography variant="h6"  sx={{ fontWeight: 800 }}>
                  Task details
                </Typography>
              </Stack>
            </DialogTitle>

            <Divider />

            <DialogContent>
              <Typography
                variant="h5"

                sx={{ mb: 2, overflowWrap: "anywhere" , fontWeight: 800, }}>
                {selectedTask.title}
              </Typography>

              <Typography
                variant="subtitle2"
                color="text.secondary"
                sx={{ mb: 0.5 }}>
                Description
              </Typography>

              <Typography sx={{ mb: 3, whiteSpace: "pre-wrap" }}>
                {selectedTask.description || "No description available."}
              </Typography>

              <Divider sx={{ mb: 2 }} />

              <Stack spacing={2}>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Start date
                  </Typography>
                  <Typography  sx={{ fontWeight: 600 }}>
                    {formatDisplayDate(selectedTask.startDate)}
                  </Typography>
                </Box>

                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Due date
                  </Typography>
                  <Typography  sx={{ fontWeight: 600 }}>
                    {formatDisplayDate(selectedTask.dueDate)}
                  </Typography>
                </Box>

                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Status
                  </Typography>
                  <Box sx={{ mt: 0.5 }}>
                    <Chip
                      label={
                        statusLabels[selectedTask.status] ||
                        selectedTask.status
                      }
                      size="small"
                    />
                  </Box>
                </Box>

                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Priority
                  </Typography>
                  <Box sx={{ mt: 0.5 }}>
                    <Chip
                      label={selectedTask.priority}
                      size="small"
                      sx={{
                        color: getPriorityColor(selectedTask.priority),
                        fontWeight: 700,
                      }}
                    />
                  </Box>
                </Box>

                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Project
                  </Typography>
                  <Typography  sx={{ fontWeight: 600 }}>
                    {selectedTask.project?.name || "No project assigned"}
                  </Typography>
                </Box>
              </Stack>
            </DialogContent>

            <DialogActions sx={{ p: 2 }}>
              <Button
                color="inherit"
                onClick={() => setSelectedTask(null)}
                sx={{ textTransform: "none", borderRadius: 2 }}
              >
                Close
              </Button>
              <Button
                variant="contained"
                onClick={handleOpenEdit}
                sx={{
                  textTransform: "none",
                  borderRadius: 2,
                  bgcolor: "primary.main",
                  "&:hover": { bgcolor: "primary.dark" },
                }}
              >
                Edit task
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Box>
  );
}
