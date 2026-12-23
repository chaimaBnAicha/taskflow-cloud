
package com.taskflow.backend.service;

import com.taskflow.backend.entity.Task;
import com.taskflow.backend.repository.TaskRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
public class CalendarService {

    private final TaskRepository taskRepository;

    public CalendarService(TaskRepository taskRepository) {
        this.taskRepository = taskRepository;
    }

    public List<Task> getTasksBetweenDates(
            Long userId,
            LocalDate startDate,
            LocalDate endDate
    ) {
        if (startDate == null || endDate == null) {
            throw new IllegalArgumentException(
                    "Start date and end date are required."
            );
        }

        if (startDate.isAfter(endDate)) {
            throw new IllegalArgumentException(
                    "Start date cannot be after end date."
            );
        }

        List<Task> tasks =
                taskRepository.findByUserIdAndStartDateBetween(
                        userId,
                        startDate,
                        endDate
                );

        List<Task> deadlineTasks =
                taskRepository.findByUserIdAndDueDateBetween(
                        userId,
                        startDate,
                        endDate
                );

        // Merge both results without duplicates
        for (Task task : deadlineTasks) {
            if (!tasks.contains(task)) {
                tasks.add(task);
            }
        }

        return tasks;
    }
}
