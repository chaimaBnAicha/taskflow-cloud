
package com.taskflow.backend.dto;

import com.taskflow.backend.entity.ProjectStatus;
import java.time.LocalDate;

public record ProjectRequest(
        String name,
        String description,
        LocalDate startDate,
        LocalDate deadline,
        ProjectStatus status
) {
}
