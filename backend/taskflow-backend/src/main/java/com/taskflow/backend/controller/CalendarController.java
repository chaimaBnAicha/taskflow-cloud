
package com.taskflow.backend.controller;

import com.taskflow.backend.dto.CalendarTaskResponse;
import com.taskflow.backend.entity.Task;
import com.taskflow.backend.entity.User;
import com.taskflow.backend.repository.UserRepository;
import com.taskflow.backend.service.CalendarService;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/calendar")
public class CalendarController {

    private final CalendarService calendarService;
    private final UserRepository userRepository;

    public CalendarController(
            CalendarService calendarService,
            UserRepository userRepository
    ) {
        this.calendarService = calendarService;
        this.userRepository = userRepository;
    }

    @GetMapping("/tasks")
    public List<CalendarTaskResponse> getCalendarTasks(

            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate startDate,

            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate endDate,

            Authentication authentication
    ) {

        String email = authentication.getName();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        System.out.println("========== CALENDAR BACKEND DEBUG ==========");
        System.out.println("Authenticated user ID: " + user.getId());
        System.out.println("Start date: " + startDate);
        System.out.println("End date: " + endDate);

        List<Task> tasks = calendarService.getTasksBetweenDates(
                user.getId(),
                startDate,
                endDate
        );

        System.out.println("Tasks found: " + tasks.size());
        System.out.println("=============================================");

        return tasks.stream()
                .map(task -> {
                    CalendarTaskResponse.ProjectSummary project = null;

                    if (task.getProject() != null) {
                        project = new CalendarTaskResponse.ProjectSummary(
                                task.getProject().getId(),
                                task.getProject().getName()
                        );
                    }

                    return new CalendarTaskResponse(
                            task.getId(),
                            task.getTitle(),
                            task.getDescription(),
                            task.getStatus() != null
                                    ? task.getStatus().name() : null,
                            task.getPriority() != null
                                    ? task.getPriority().name() : null,
                            task.getStartDate(),
                            task.getDueDate(),
                            task.getCreatedAt(),
                            project
                    );
                })
                .toList();
    }
}
