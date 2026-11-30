package com.example.todo.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreateTaskRequest(
        @NotBlank(message = "Task title cannot be empty")
        @Size(max = 250, message = "Task title must be 250 characters or fewer")
        String title
) {}
