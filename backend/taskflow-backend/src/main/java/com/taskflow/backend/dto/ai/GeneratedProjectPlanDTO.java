
package com.taskflow.backend.dto.ai;

import java.util.List;

public record GeneratedProjectPlanDTO(
        String projectName,
        String summary,
        List<GeneratedPhaseDTO> phases
) {}
