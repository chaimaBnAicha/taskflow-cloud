
package com.taskflow.backend.service;

import com.taskflow.backend.dto.ai.GroqChatRequest;
import com.taskflow.backend.dto.ai.GroqChatResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.List;

@Service
public class GroqAIService {

    private final RestClient groqRestClient;
    private final String model;
    private final String chatCompletionsPath;

    public GroqAIService(
            RestClient groqRestClient,
            @Value("${groq.api.model}") String model,
            @Value("${groq.api.chat-completions-path}") String chatCompletionsPath
    ) {
        this.groqRestClient = groqRestClient;
        this.model = model;
        this.chatCompletionsPath = chatCompletionsPath;
    }

    public String generateResponse(String prompt) {

        GroqChatRequest request = new GroqChatRequest(
                model,
                List.of(new GroqChatRequest.Message("user", prompt)),
                0.3,
                4000
        );

        GroqChatResponse response = groqRestClient
                .post()
                .uri(chatCompletionsPath)
                .contentType(MediaType.APPLICATION_JSON)
                .body(request)
                .retrieve()
                .body(GroqChatResponse.class);

        if (response == null
                || response.choices() == null
                || response.choices().isEmpty()
                || response.choices().get(0).message() == null) {

            throw new IllegalStateException(
                    "Groq returned an empty response."
            );
        }

        GroqChatResponse.Choice choice = response.choices().get(0);

        System.out.println(
                "Groq finish_reason: " + choice.finish_reason()
        );

        if ("length".equals(choice.finish_reason())) {
            throw new IllegalStateException(
                    "The AI response was truncated because it reached the token limit."
            );
        }

        String content = choice.message().content();

        if (content == null || content.isBlank()) {
            throw new IllegalStateException(
                    "Groq returned empty content."
            );
        }

        return content;
    }
}
