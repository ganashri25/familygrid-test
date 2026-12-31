package com.familygrid.api.auth

import com.familygrid.api.models.UserResponse
import org.springframework.jdbc.core.JdbcTemplate
import org.springframework.jdbc.core.RowMapper
import org.springframework.stereotype.Repository
import java.sql.Timestamp
import java.time.Instant
import java.util.UUID

@Repository
class AuthRepository(private val jdbc: JdbcTemplate) {
    private val authMapper = RowMapper { rs, _ ->
        val id = rs.getObject("id", UUID::class.java)
        val email = rs.getString("email")
        val fullName = rs.getString("full_name")
        val role = rs.getString("role")
        val isActive = rs.getBoolean("is_active")
        val createdAt = rs.getTimestamp("created_at").toInstant()
        val updatedAt = rs.getTimestamp("updated_at").toInstant()
        AuthUserRecord(
            id = id,
            email = email,
            passwordHash = rs.getString("password_hash"),
            fullName = fullName,
            role = role,
            isActive = isActive,
            userResponse = UserResponse(id, email, fullName, role, isActive, createdAt, updatedAt),
        )
    }

    fun findByEmail(email: String): AuthUserRecord? =
        jdbc.query("SELECT * FROM users WHERE email = ?", authMapper, email).firstOrNull()

    fun findById(id: UUID): AuthUserRecord? =
        jdbc.query("SELECT * FROM users WHERE id = ?", authMapper, id).firstOrNull()

    fun createUser(email: String, passwordHash: String, fullName: String): AuthUserRecord =
        jdbc.queryForObject(
            """
            INSERT INTO users (email, password_hash, full_name, role)
            VALUES (?, ?, ?, 'member')
            RETURNING *
            """.trimIndent(),
            authMapper, email, passwordHash, fullName
        )!!

    fun updatePassword(userId: UUID, newPasswordHash: String) {
        jdbc.update("UPDATE users SET password_hash = ? WHERE id = ?", newPasswordHash, userId)
    }

    fun createResetToken(userId: UUID, tokenHash: String, expiresAt: Instant) {
        jdbc.update(
            "INSERT INTO password_reset_tokens (user_id, token_hash, expires_at) VALUES (?, ?, ?)",
            userId, tokenHash, Timestamp.from(expiresAt)
        )
    }

    fun consumeResetToken(tokenHash: String): UUID? {
        val rows = jdbc.query(
            """
            UPDATE password_reset_tokens
            SET used_at = NOW()
            WHERE token_hash = ? AND used_at IS NULL AND expires_at > NOW()
            RETURNING user_id
            """.trimIndent(),
            { rs, _ -> rs.getObject("user_id", UUID::class.java) },
            tokenHash
        )
        return rows.firstOrNull()
    }
}
