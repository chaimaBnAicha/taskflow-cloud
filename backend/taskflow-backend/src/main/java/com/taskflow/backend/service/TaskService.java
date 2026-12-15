
package com.taskflow.backend.service;

import com.taskflow.backend.dto.TaskRequest;
import com.taskflow.backend.dto.TaskResponse;
import com.taskflow.backend.entity.Project;
import com.taskflow.backend.entity.Task;
import com.taskflow.backend.entity.User;
import com.taskflow.backend.exception.ResourceNotFoundException;
import com.taskflow.backend.repository.ProjectRepository;
import com.taskflow.backend.repository.TaskRepository;
import com.taskflow.backend.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class TaskService {

    private final TaskRepository taskRepository;
    private final UserRepository userRepository;
    private final ProjectRepository projectRepository;

    public TaskService(
            TaskRepository taskRepository,
            UserRepository userRepository,
            ProjectRepository projectRepository) {

        this.taskRepository = taskRepository;
        this.userRepository = userRepository;
        this.projectRepository = projectRepository;
    }

    private User getUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));
    }

    private Project getProject(Long projectId, User user) {
        if (projectId == null) {
            return null;
        }

        return projectRepository
                .findByIdAndUser_Id(projectId, user.getId())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Project not found"));
    }

    private TaskResponse toResponse(Task task) {
        return new TaskResponse(
                task.getId(),
                task.getTitle(),
                task.getDescription(),
                task.getStatus(),
                task.getPriority(),
                task.getStartDate(),
                task.getDueDate(),
                task.getCreatedAt(),
                task.getProject() != null
                        ? task.getProject().getId()
                        : null
        );
    }

    private Task getTaskByIdEntity(Long id, String email) {
        User user = getUserByEmail(email);

        return taskRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Task not found"));
    }

    public List<TaskResponse> getAllTasks(String email) {
        User user = getUserByEmail(email);

        return taskRepository.findByUserId(user.getId())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public TaskResponse getTaskById(Long id, String email) {
        return toResponse(getTaskByIdEntity(id, email));
    }

    public List<TaskResponse> getTasksByProject(
            Long projectId, String email) {

        User user = getUserByEmail(email);
        getProject(projectId, user);

        return taskRepository
                .findByProjectIdAndUserId(projectId, user.getId())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public TaskResponse createTask(
            TaskRequest request, String email) {

        User user = getUserByEmail(email);

        Task task = new Task();
        task.setTitle(request.title());
        task.setDescription(request.description());
        task.setStatus(request.status());
        task.setPriority(request.priority());
        task.setStartDate(request.startDate());
        task.setDueDate(request.dueDate());
        task.setUser(user);
        task.setProject(getProject(request.projectId(), user));

        return toResponse(taskRepository.save(task));
    }

    public TaskResponse updateTask(
            Long id, TaskRequest request, String email) {

        Task existingTask = getTaskByIdEntity(id, email);

        existingTask.setTitle(request.title());
        existingTask.setDescription(request.description());
        existingTask.setStatus(request.status());
        existingTask.setPriority(request.priority());
        existingTask.setStartDate(request.startDate());
        existingTask.setDueDate(request.dueDate());
        existingTask.setProject(
                getProject(request.projectId(), existingTask.getUser())
        );

        return toResponse(taskRepository.save(existingTask));
    }

    public void deleteTask(Long id, String email) {
        Task task = getTaskByIdEntity(id, email);
        taskRepository.delete(task);
    }
}
