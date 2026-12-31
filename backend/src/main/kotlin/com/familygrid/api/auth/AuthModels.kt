package com.familygrid.api.auth

import com.familygrid.api.models.UserResponse
import java.util.UUID

data class SignupRequest(
    val fullName: String,
    val email: String,
    val password: String,
)

data class LoginRequest(
    val email: String,
    val password: String,
)

data class ForgotPasswordRequest(
    val email: String,
)

data class ResetPasswordRequest(
    val token: String,
    val newPassword: String,
)

data class ChangePasswordRequest(
    val currentPassword: String,
    val newPassword: String,
)

data class AuthResponse(
    val token: String,
    val tokenType: String = "Bearer",
    val expiresInSeconds: Long,
    val user: UserResponse,
)

data class MessageResponse(
    val message: String,
    val resetToken: String? = null,
)

data class AuthUserRecord(
    val id: UUID,
    val email: String,
    val passwordHash: String,
    val fullName: String,
    val role: String,
    val isActive: Boolean,
    val userResponse: UserResponse,
)
