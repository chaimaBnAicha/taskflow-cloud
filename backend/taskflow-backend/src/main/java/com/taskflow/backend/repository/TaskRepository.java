
package com.taskflow.backend.repository;

import com.taskflow.backend.entity.Task;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface TaskRepository extends JpaRepository<Task, Long> {

    List<Task> findByUserId(Long userId);

    Optional<Task> findByIdAndUserId(Long id, Long userId);

    List<Task> findByProjectIdAndUserId(Long projectId, Long userId);

    // Tasks scheduled within a date range
    @EntityGraph(attributePaths = "project")
    List<Task> findByUserIdAndStartDateBetween(
            Long userId,
            LocalDate startDate,
            LocalDate endDate
    );

    // Tasks whose deadlines fall within a date range
    @EntityGraph(attributePaths = "project")
    List<Task> findByUserIdAndDueDateBetween(
            Long userId,
            LocalDate startDate,
            LocalDate endDate
    );
}
