
package com.taskflow.backend.controller;

import com.taskflow.backend.dto.ProjectRequest;
import com.taskflow.backend.dto.ProjectResponse;
import com.taskflow.backend.dto.ai.GeneratedProjectPlanDTO;
import com.taskflow.backend.service.AIProjectPlannerService;
import com.taskflow.backend.service.ProjectService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/projects")
public class ProjectController {

    private final ProjectService projectService;
    private final AIProjectPlannerService aiProjectPlannerService;

    public ProjectController(
            ProjectService projectService,
            AIProjectPlannerService aiProjectPlannerService
    ) {
        this.projectService = projectService;
        this.aiProjectPlannerService = aiProjectPlannerService;
    }

    private String getCurrentUserEmail() {
        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null
                || !authentication.isAuthenticated()
                || authentication.getName().equals("anonymousUser")) {
            throw new org.springframework.web.server.ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "User is not authenticated"
            );
        }

        return authentication.getName();
    }
    @GetMapping
    public List<ProjectResponse> getAllProjects() {
        return projectService.getAllProjects(getCurrentUserEmail());
    }

    @GetMapping("/{id}")
    public ProjectResponse getProjectById(@PathVariable Long id) {
        return projectService.getProjectById(
                id, getCurrentUserEmail());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ProjectResponse createProject(
            @Valid @RequestBody ProjectRequest request) {
        return projectService.createProject(
                request, getCurrentUserEmail());
    }

    @PutMapping("/{id}")
    public ProjectResponse updateProject(
            @PathVariable Long id,
            @Valid @RequestBody ProjectRequest request) {
        return projectService.updateProject(
                id, request, getCurrentUserEmail());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteProject(@PathVariable Long id) {
        projectService.deleteProject(id, getCurrentUserEmail());
    }

    // AI Project Planner
    @PostMapping("/{id}/generate-plan")
    public GeneratedProjectPlanDTO generateProjectPlan(
            @PathVariable Long id
    ) {
        return aiProjectPlannerService.generateProjectPlan(
                id,
                getCurrentUserEmail()
        );
    }
}
