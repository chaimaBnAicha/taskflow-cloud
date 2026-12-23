package com.taskflow.backend.controller;

import com.taskflow.backend.service.GroqAIService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/ai")
public class GroqTestController {

    private final GroqAIService groqAIService;

    public GroqTestController(GroqAIService groqAIService) {
        this.groqAIService = groqAIService;
    }

    @GetMapping("/test")
    public String testGroqConnection() {

        return groqAIService.generateResponse(
                "Reply with exactly this sentence: TaskFlow AI is connected successfully."
        );
    }
}