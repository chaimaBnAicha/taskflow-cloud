
package com.taskflow.backend.service;

import tools.jackson.core.JacksonException;
import tools.jackson.databind.ObjectMapper;

import com.taskflow.backend.dto.ProjectResponse;
import com.taskflow.backend.dto.ai.GeneratedProjectPlanDTO;

import org.springframework.stereotype.Service;

@Service
public class AIProjectPlannerService {

    private final ProjectService projectService;
    private final GroqAIService groqAIService;
    private final ObjectMapper objectMapper;

    public AIProjectPlannerService(
            ProjectService projectService,
            GroqAIService groqAIService,
            ObjectMapper objectMapper
    ) {
        this.projectService = projectService;
        this.groqAIService = groqAIService;
        this.objectMapper = objectMapper;
    }

    public GeneratedProjectPlanDTO generateProjectPlan(
            Long projectId,
            String email
    ) {

        // 1. Retrieve project and verify ownership
        ProjectResponse project =
                projectService.getProjectById(projectId, email);

        // 2. Validate project description
        String description = project.description();

        if (description == null || description.isBlank()) {
            throw new IllegalArgumentException(
                    "This project has no description. " +
                            "Please add a description before generating tasks with AI."
            );
        }

        String cleanedDescription = description.trim();

        String[] words = cleanedDescription.split("\\s+");

        long distinctLetters = cleanedDescription
                .toLowerCase()
                .chars()
                .filter(Character::isLetter)
                .distinct()
                .count();

        if (cleanedDescription.length() < 20
                || words.length < 3
                || distinctLetters < 5) {

            throw new IllegalArgumentException(
                    "The project description is too short or invalid. " +
                            "Please provide a meaningful description of at least 20 characters."
            );
        }

        // 3. Build AI prompt
        String prompt = """
                You are an experienced project manager.

                Analyze the project information and generate a realistic,
                concise project plan.

                PROJECT NAME:
                %s

                PROJECT DESCRIPTION:
                %s

                START DATE:
                %s

                DEADLINE:
                %s

                IMPORTANT VALIDATION RULES:

                - The description must describe a real software project,
                  business project, or other identifiable project.
                - If the description is meaningless, random, or unrelated
                  to a project, do not generate a plan.
                - Do not invent project requirements.
                - If the description is invalid, return an empty phases array
                  and explain the problem in the summary.

                PLAN REQUIREMENTS:

                - Generate exactly 3 or 4 logical phases.
                - Each phase must contain 2 or 3 actionable tasks.
                - Use short, clear phase names.
                - Keep each phase description under 20 words.
                - Keep each task description under 25 words.
                - Assign priority: LOW, MEDIUM, or HIGH.
                - Use ISO dates (YYYY-MM-DD) for dueDate.
                - Use null for dueDate if dates cannot be determined.
                - Respect the project start date and deadline.
                - Do not add unnecessary tasks.

                RESPONSE RULES:

                Return ONLY valid JSON.
                Do not use Markdown or code fences.
                Do not add explanations outside the JSON.
                Do not include additional properties.

                Use exactly this structure:

                {
                  "projectName": "Project name",
                  "summary": "Short project summary",
                  "phases": [
                    {
                      "name": "Phase name",
                      "description": "Short phase description",
                      "tasks": [
                        {
                          "title": "Task title",
                          "description": "Short task description",
                          "priority": "HIGH",
                          "dueDate": null
                        }
                      ]
                    }
                  ]
                }
                """.formatted(
                project.name(),
                cleanedDescription,
                project.startDate() != null
                        ? project.startDate().toString()
                        : "Not specified",
                project.deadline() != null
                        ? project.deadline().toString()
                        : "Not specified"
        );

        // 4. Generate AI response
        String aiResponse = groqAIService.generateResponse(prompt);

        // 5. Extract JSON
        String json = extractJson(aiResponse);

        // 6. Convert JSON to DTO
        try {

            GeneratedProjectPlanDTO plan = objectMapper.readValue(
                    json,
                    GeneratedProjectPlanDTO.class
            );

            if (plan == null || plan.phases() == null) {
                throw new IllegalStateException(
                        "The AI returned an incomplete project plan."
                );
            }

            if (plan.phases().isEmpty()) {
                throw new IllegalStateException(
                        "The AI could not generate a valid plan. " +
                                "Please provide a clearer project description."
                );
            }

            return plan;

        } catch (JacksonException e) {

            throw new IllegalStateException(
                    "Unable to parse the AI-generated project plan.",
                    e
            );
        }
    }

    // 7. Extract JSON from AI response
    private String extractJson(String response) {

        if (response == null || response.isBlank()) {
            throw new IllegalStateException(
                    "Groq returned an empty response."
            );
        }

        String cleaned = response.trim();

        int firstBrace = cleaned.indexOf('{');
        int lastBrace = cleaned.lastIndexOf('}');

        if (firstBrace == -1
                || lastBrace == -1
                || firstBrace > lastBrace) {

            throw new IllegalStateException(
                    "Groq did not return a valid JSON object."
            );
        }

        return cleaned.substring(firstBrace, lastBrace + 1);
    }
}
