
package com.taskflow.backend.dto.ai;

import java.util.List;

public record GroqChatResponse(
        List<Choice> choices
) {
    public record Choice(
            Message message,
            String finish_reason
    ) {}

    public record Message(
            String role,
            String content
    ) {}
}
