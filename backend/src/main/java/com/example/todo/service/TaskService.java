package com.example.todo.service;

import com.example.todo.dto.TaskStats;
import com.example.todo.entity.Task;
import com.example.todo.repository.TaskRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class TaskService {
    private final TaskRepository repository;

    public TaskService(TaskRepository repository) {
        this.repository = repository;
    }

    public List<Task> getTasks(String search) {
        if (search == null || search.isBlank()) {
            return repository.findAllByOrderByIdDesc();
        }
        return repository.findByTitleContainingIgnoreCaseOrderByIdDesc(search.trim());
    }

    public Task addTask(String title) {
        return repository.save(new Task(title.trim()));
    }

    public Task toggleTask(Long id) {
        Task task = repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Task not found"));
        task.setCompleted(!task.isCompleted());
        return repository.save(task);
    }

    public void deleteTask(Long id) {
        if (!repository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Task not found");
        }
        repository.deleteById(id);
    }

    public void clearTasks() {
        repository.deleteAllInBatch();
    }

    public TaskStats getStats() {
        long total = repository.count();
        long completed = repository.countByCompletedTrue();
        return new TaskStats(total, completed, total - completed);
    }
}
