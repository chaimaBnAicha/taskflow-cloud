
package com.taskflow.backend.service;

import com.taskflow.backend.dto.ProjectRequest;
import com.taskflow.backend.dto.ProjectResponse;
import com.taskflow.backend.entity.Project;
import com.taskflow.backend.entity.ProjectStatus;
import com.taskflow.backend.entity.User;
import com.taskflow.backend.exception.ResourceNotFoundException;
import com.taskflow.backend.repository.ProjectRepository;
import com.taskflow.backend.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ProjectService {

    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;

    public ProjectService(
            ProjectRepository projectRepository,
            UserRepository userRepository) {
        this.projectRepository = projectRepository;
        this.userRepository = userRepository;
    }

    private User getUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));
    }

    private ProjectResponse toResponse(Project project) {
        return new ProjectResponse(
                project.getId(),
                project.getName(),
                project.getDescription(),
                project.getStartDate(),
                project.getDeadline(),
                project.getStatus(),
                project.getCreatedAt()
        );
    }

    private Project getProjectByIdEntity(Long id, String email) {
        User user = getUserByEmail(email);

        return projectRepository
                .findByIdAndUser_Id(id, user.getId())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Project not found"));
    }

    public List<ProjectResponse> getAllProjects(String email) {
        User user = getUserByEmail(email);

        return projectRepository.findAllByUser_Id(user.getId())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public ProjectResponse getProjectById(Long id, String email) {
        return toResponse(getProjectByIdEntity(id, email));
    }

    public ProjectResponse createProject(
            ProjectRequest request, String email) {

        User user = getUserByEmail(email);

        Project project = new Project();
        project.setName(request.name());
        project.setDescription(request.description());
        project.setStartDate(request.startDate());
        project.setDeadline(request.deadline());
        project.setStatus(
                request.status() != null
                        ? request.status()
                        : ProjectStatus.PLANNING
        );
        project.setUser(user);

        return toResponse(projectRepository.save(project));
    }

    public ProjectResponse updateProject(
            Long id, ProjectRequest request, String email) {

        Project existingProject = getProjectByIdEntity(id, email);

        existingProject.setName(request.name());
        existingProject.setDescription(request.description());
        existingProject.setStartDate(request.startDate());
        existingProject.setDeadline(request.deadline());

        if (request.status() != null) {
            existingProject.setStatus(request.status());
        }

        return toResponse(projectRepository.save(existingProject));
    }
    public void deleteProject(Long id, String email) {
        Project project = getProjectByIdEntity(id, email);
        projectRepository.delete(project);
    }
}
