
package com.taskflow.backend.dto.ai;

import java.time.LocalDate;

public record GeneratedTaskDTO(
        String title,
        String description,
        String priority,
        LocalDate dueDate
) {}
