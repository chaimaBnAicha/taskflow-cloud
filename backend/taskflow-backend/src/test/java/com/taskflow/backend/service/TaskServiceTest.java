
package com.taskflow.backend.service;

import com.taskflow.backend.dto.TaskRequest;
import com.taskflow.backend.dto.TaskResponse;
import com.taskflow.backend.entity.Task;
import com.taskflow.backend.entity.TaskPriority;
import com.taskflow.backend.entity.TaskStatus;
import com.taskflow.backend.entity.User;
import com.taskflow.backend.exception.ResourceNotFoundException;
import com.taskflow.backend.repository.ProjectRepository;
import com.taskflow.backend.repository.TaskRepository;
import com.taskflow.backend.repository.UserRepository;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;

import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class TaskServiceTest {

    @Mock
    private TaskRepository taskRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private ProjectRepository projectRepository;

    @InjectMocks
    private TaskService taskService;

    private User user;
    private Task task;
    private final String email = "test@example.com";

    @BeforeEach
    void setUp() {
        user = new User();
        user.setId(1L);
        user.setName("Test User");
        user.setEmail(email);
        user.setPassword("encoded-password");

        task = new Task();
        task.setId(10L);
        task.setTitle("Learn Spring Boot");
        task.setDescription("Practice unit testing");
        task.setStatus(TaskStatus.TODO);
        task.setPriority(TaskPriority.HIGH);
        task.setStartDate(LocalDate.of(2027, 1, 5));
        task.setDueDate(LocalDate.of(2027, 1, 15));
        task.setUser(user);
    }

    @Test
    void shouldGetAllTasks() {
        when(userRepository.findByEmail(email))
                .thenReturn(Optional.of(user));

        when(taskRepository.findByUserId(1L))
                .thenReturn(List.of(task));

        List<TaskResponse> result =
                taskService.getAllTasks(email);

        assertEquals(1, result.size());
        assertEquals("Learn Spring Boot", result.get(0).title());
        assertEquals(
                LocalDate.of(2027, 1, 5),
                result.get(0).startDate()
        );

        verify(taskRepository).findByUserId(1L);
    }

    @Test
    void shouldCreateTask() {
        LocalDate startDate = LocalDate.of(2027, 2, 1);
        LocalDate dueDate = LocalDate.of(2027, 2, 10);

        TaskRequest request = new TaskRequest(
                "New Task",
                "Task description",
                TaskStatus.TODO,
                TaskPriority.MEDIUM,
                startDate,
                dueDate,
                null
        );

        when(userRepository.findByEmail(email))
                .thenReturn(Optional.of(user));

        when(taskRepository.save(any(Task.class)))
                .thenAnswer(invocation -> {
                    Task savedTask = invocation.getArgument(0);
                    savedTask.setId(20L);
                    return savedTask;
                });

        TaskResponse result =
                taskService.createTask(request, email);

        assertNotNull(result);
        assertEquals(20L, result.id());
        assertEquals("New Task", result.title());
        assertEquals(TaskStatus.TODO, result.status());
        assertEquals(TaskPriority.MEDIUM, result.priority());
        assertEquals(startDate, result.startDate());
        assertEquals(dueDate, result.dueDate());
        assertNull(result.projectId());

        ArgumentCaptor<Task> captor =
                ArgumentCaptor.forClass(Task.class);

        verify(taskRepository).save(captor.capture());

        assertEquals(user, captor.getValue().getUser());
        assertEquals(startDate, captor.getValue().getStartDate());
        assertEquals(dueDate, captor.getValue().getDueDate());
        assertNull(captor.getValue().getProject());
    }

    @Test
    void shouldGetTaskById() {
        when(userRepository.findByEmail(email))
                .thenReturn(Optional.of(user));

        when(taskRepository.findByIdAndUserId(10L, 1L))
                .thenReturn(Optional.of(task));

        TaskResponse result =
                taskService.getTaskById(10L, email);

        assertNotNull(result);
        assertEquals(10L, result.id());
        assertEquals("Learn Spring Boot", result.title());
        assertEquals(
                LocalDate.of(2027, 1, 5),
                result.startDate()
        );

        verify(taskRepository)
                .findByIdAndUserId(10L, 1L);
    }

    @Test
    void shouldUpdateTask() {
        LocalDate startDate = LocalDate.of(2027, 2, 20);
        LocalDate dueDate = LocalDate.of(2027, 3, 1);

        TaskRequest request = new TaskRequest(
                "Updated Task",
                "Updated description",
                TaskStatus.IN_PROGRESS,
                TaskPriority.HIGH,
                startDate,
                dueDate,
                null
        );

        when(userRepository.findByEmail(email))
                .thenReturn(Optional.of(user));

        when(taskRepository.findByIdAndUserId(10L, 1L))
                .thenReturn(Optional.of(task));

        when(taskRepository.save(any(Task.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        TaskResponse result =
                taskService.updateTask(10L, request, email);

        assertEquals("Updated Task", result.title());
        assertEquals("Updated description", result.description());
        assertEquals(TaskStatus.IN_PROGRESS, result.status());
        assertEquals(startDate, result.startDate());
        assertEquals(dueDate, result.dueDate());
        assertNull(result.projectId());

        verify(taskRepository).save(task);
    }

    @Test
    void shouldDeleteTask() {
        when(userRepository.findByEmail(email))
                .thenReturn(Optional.of(user));

        when(taskRepository.findByIdAndUserId(10L, 1L))
                .thenReturn(Optional.of(task));

        taskService.deleteTask(10L, email);

        verify(taskRepository).delete(task);
    }

    @Test
    void shouldThrowExceptionWhenTaskDoesNotBelongToUser() {
        when(userRepository.findByEmail(email))
                .thenReturn(Optional.of(user));

        when(taskRepository.findByIdAndUserId(10L, 1L))
                .thenReturn(Optional.empty());

        assertThrows(
                ResourceNotFoundException.class,
                () -> taskService.getTaskById(10L, email)
        );

        verify(taskRepository)
                .findByIdAndUserId(10L, 1L);
    }

    @Test
    void shouldThrowExceptionWhenUserDoesNotExist() {
        when(userRepository.findByEmail(email))
                .thenReturn(Optional.empty());

        assertThrows(
                ResourceNotFoundException.class,
                () -> taskService.getAllTasks(email)
        );

        verify(taskRepository, never()).findByUserId(any());
    }
}
