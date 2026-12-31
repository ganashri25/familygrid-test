package com.familygrid.api.auth

import com.familygrid.api.common.ApiException
import com.familygrid.api.common.BadRequestException
import com.familygrid.api.common.ConflictException
import com.familygrid.api.common.Validation
import com.familygrid.api.models.UserResponse
import org.springframework.stereotype.Service
import java.security.MessageDigest
import java.security.SecureRandom
import java.time.Instant
import java.util.Base64
import java.util.UUID

@Service
class AuthService(
    private val repo: AuthRepository,
    private val jwtService: JwtService,
) {
    private val secureRandom = SecureRandom()
    private val b64Encoder = Base64.getEncoder()
    private val b64Decoder = Base64.getDecoder()

    fun signup(req: SignupRequest): AuthResponse {
        val fullName = Validation.requireNotBlank(req.fullName, "fullName")
        val email = Validation.requireEmail(req.email)
        if (req.password.length < 8) {
            throw BadRequestException("Password must be at least 8 characters long.")
        }
        if (repo.findByEmail(email) != null) {
            throw ConflictException("An account with this email already exists.")
        }
        val created = repo.createUser(email, hashPassword(req.password), fullName)
        val token = jwtService.generateToken(created.id, created.email, created.role)
        return AuthResponse(
            token = token,
            expiresInSeconds = jwtService.expirationSeconds,
            user = created.userResponse,
        )
    }

    fun login(req: LoginRequest): AuthResponse {
        val email = Validation.requireEmail(req.email)
        val user = repo.findByEmail(email)
            ?: throw ApiException(401, "Unauthorized", "Invalid email or password.")
        if (!user.isActive) {
            throw ApiException(403, "Forbidden", "This account is deactivated.")
        }
        if (!verifyPassword(req.password, user.passwordHash)) {
            throw ApiException(401, "Unauthorized", "Invalid email or password.")
        }
        val token = jwtService.generateToken(user.id, user.email, user.role)
        return AuthResponse(
            token = token,
            expiresInSeconds = jwtService.expirationSeconds,
            user = user.userResponse,
        )
    }

    fun logout(): MessageResponse =
        MessageResponse(message = "Logged out successfully. Please remove the session token from your device.")

    fun forgotPassword(req: ForgotPasswordRequest): MessageResponse {
        val email = Validation.requireEmail(req.email)
        val user = repo.findByEmail(email)
        if (user == null) {
            // Avoid leaking whether an email exists
            return MessageResponse(message = "If an account exists for $email, a password reset token has been generated.")
        }
        val rawTokenBytes = ByteArray(24).also { secureRandom.nextBytes(it) }
        val rawToken = Base64.getUrlEncoder().withoutPadding().encodeToString(rawTokenBytes)
        val tokenHash = sha256Hex(rawToken)
        repo.createResetToken(user.id, tokenHash, Instant.now().plusSeconds(1800))

        return MessageResponse(
            message = "Password reset token generated. It expires in 30 minutes.",
            resetToken = rawToken,
        )
    }

    fun resetPassword(req: ResetPasswordRequest): MessageResponse {
        val rawToken = Validation.requireNotBlank(req.token, "token")
        if (req.newPassword.length < 8) {
            throw BadRequestException("New password must be at least 8 characters long.")
        }
        val userId = repo.consumeResetToken(sha256Hex(rawToken))
            ?: throw BadRequestException("Reset token is invalid or has expired.")
        repo.updatePassword(userId, hashPassword(req.newPassword))
        return MessageResponse(message = "Your password has been reset successfully. You can now sign in.")
    }

    fun changePassword(authorizationHeader: String?, req: ChangePasswordRequest): MessageResponse {
        val current = getCurrentUser(authorizationHeader)
        val record = repo.findById(current.id)
            ?: throw ApiException(401, "Unauthorized", "User account no longer exists.")
        if (!verifyPassword(req.currentPassword, record.passwordHash)) {
            throw ApiException(401, "Unauthorized", "Current password is incorrect.")
        }
        if (req.newPassword.length < 8) {
            throw BadRequestException("New password must be at least 8 characters long.")
        }
        repo.updatePassword(record.id, hashPassword(req.newPassword))
        return MessageResponse(message = "Password updated successfully.")
    }

    fun getCurrentUser(authorizationHeader: String?): UserResponse {
        if (authorizationHeader.isNullOrBlank() || !authorizationHeader.startsWith("Bearer ")) {
            throw ApiException(401, "Unauthorized", "Missing Bearer authentication token.")
        }
        val token = authorizationHeader.removePrefix("Bearer ").trim()
        val userId: UUID = jwtService.verifyAndExtractUserId(token)
        val user = repo.findById(userId)
            ?: throw ApiException(401, "Unauthorized", "User account no longer exists.")
        return user.userResponse
    }

    private fun hashPassword(raw: String): String {
        val salt = ByteArray(16).also { secureRandom.nextBytes(it) }
        val hash = sha256WithSalt(salt, raw)
        return "sha256:${b64Encoder.encodeToString(salt)}:${b64Encoder.encodeToString(hash)}"
    }

    private fun verifyPassword(raw: String, stored: String): Boolean {
        val parts = stored.split(":")
        if (parts.size != 3 || parts[0] != "sha256") return false
        val salt = b64Decoder.decode(parts[1])
        val expectedHash = b64Decoder.decode(parts[2])
        val actualHash = sha256WithSalt(salt, raw)
        return MessageDigest.isEqual(expectedHash, actualHash)
    }

    private fun sha256WithSalt(salt: ByteArray, raw: String): ByteArray =
        MessageDigest.getInstance("SHA-256").apply {
            update(salt)
            update(raw.toByteArray(Charsets.UTF_8))
        }.digest()

    private fun sha256Hex(value: String): String =
        MessageDigest.getInstance("SHA-256")
            .digest(value.toByteArray(Charsets.UTF_8))
            .joinToString("") { "%02x".format(it) }
}
