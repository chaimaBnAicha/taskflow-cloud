
package com.taskflow.backend.dto.ai;

import java.util.List;

public record GeneratedPhaseDTO(
        String name,
        String description,
        List<GeneratedTaskDTO> tasks
) {}
