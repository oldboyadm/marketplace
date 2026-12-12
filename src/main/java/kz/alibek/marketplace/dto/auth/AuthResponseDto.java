package kz.alibek.marketplace.dto.auth;

import kz.alibek.marketplace.model.User;
import kz.alibek.marketplace.model.UserRole;

import java.time.LocalDateTime;

public record AuthResponseDto(
        Long id,
        String name,
        String email,
        UserRole role,
        String apiKey,
        LocalDateTime createdAt,
        LocalDateTime updatedAt) {
    public static AuthResponseDto of(User user) {
        return new AuthResponseDto(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getRole(),
                user.getApiKey(),
                user.getCreatedAt(),
                user.getUpdatedAt()
        );
    }
}