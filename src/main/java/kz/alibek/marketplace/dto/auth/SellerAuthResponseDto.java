package kz.alibek.marketplace.dto.auth;

import kz.alibek.marketplace.model.User;
import kz.alibek.marketplace.model.UserRole;

public record SellerAuthResponseDto(
        Long id,
        String name,
        String email,
        UserRole role,
        String apiKey) {
    public static SellerAuthResponseDto of (User user){
        return new SellerAuthResponseDto(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getRole(),
                user.getApiKey()
        );
    }
}

