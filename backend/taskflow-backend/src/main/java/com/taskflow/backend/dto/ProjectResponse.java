
package com.taskflow.backend.dto;

import com.taskflow.backend.entity.ProjectStatus;
import java.time.LocalDate;
import java.time.LocalDateTime;

public record ProjectResponse(
        Long id,
        String name,
        String description,
        LocalDate startDate,
        LocalDate deadline,
        ProjectStatus status,
        LocalDateTime createdAt
) {
}
