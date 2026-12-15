
package com.taskflow.backend.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;

public class CalendarTaskResponse {

    private Long id;
    private String title;
    private String description;
    private String status;
    private String priority;
    private LocalDate startDate;
    private LocalDate dueDate;
    private LocalDateTime createdAt;
    private ProjectSummary project;

    public CalendarTaskResponse(
            Long id,
            String title,
            String description,
            String status,
            String priority,
            LocalDate startDate,
            LocalDate dueDate,
            LocalDateTime createdAt,
            ProjectSummary project
    ) {
        this.id = id;
        this.title = title;
        this.description = description;
        this.status = status;
        this.priority = priority;
        this.startDate = startDate;
        this.dueDate = dueDate;
        this.createdAt = createdAt;
        this.project = project;
    }

    public Long getId() {
        return id;
    }

    public String getTitle() {
        return title;
    }

    public String getDescription() {
        return description;
    }

    public String getStatus() {
        return status;
    }

    public String getPriority() {
        return priority;
    }

    public LocalDate getStartDate() {
        return startDate;
    }

    public LocalDate getDueDate() {
        return dueDate;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public ProjectSummary getProject() {
        return project;
    }

    public static class ProjectSummary {

        private Long id;
        private String name;

        public ProjectSummary(Long id, String name) {
            this.id = id;
            this.name = name;
        }

        public Long getId() {
            return id;
        }

        public String getName() {
            return name;
        }
    }
}
