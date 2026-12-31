package com.familygrid.api.auth

import com.familygrid.api.common.ApiException
import org.springframework.beans.factory.annotation.Value
import org.springframework.stereotype.Service
import java.nio.charset.StandardCharsets
import java.security.MessageDigest
import java.time.Instant
import java.util.Base64
import java.util.UUID
import javax.crypto.Mac
import javax.crypto.spec.SecretKeySpec

@Service
class JwtService(
    @Value("\${familygrid.jwt.secret:familygrid-dev-jwt-secret-change-me-in-production-32bytes}")
    private val secret: String,
    @Value("\${familygrid.jwt.expiration-seconds:86400}")
    val expirationSeconds: Long,
) {
    private val urlEncoder = Base64.getUrlEncoder().withoutPadding()
    private val urlDecoder = Base64.getUrlDecoder()

    fun generateToken(userId: UUID, email: String, role: String): String {
        val now = Instant.now().epochSecond
        val exp = now + expirationSeconds
        val header = """{"alg":"HS256","typ":"JWT"}"""
        val payload = """{"sub":"$userId","email":"${escapeJson(email)}","role":"${escapeJson(role)}","iat":$now,"exp":$exp}"""

        val encodedHeader = urlEncoder.encodeToString(header.toByteArray(StandardCharsets.UTF_8))
        val encodedPayload = urlEncoder.encodeToString(payload.toByteArray(StandardCharsets.UTF_8))
        val signingInput = "$encodedHeader.$encodedPayload"
        val signature = sign(signingInput)
        return "$signingInput.$signature"
    }

    fun verifyAndExtractUserId(token: String): UUID {
        val parts = token.split(".")
        if (parts.size != 3) throw unauthorized("Invalid authentication token.")

        val signingInput = "${parts[0]}.${parts[1]}"
        val expectedSig = sign(signingInput)
        if (!MessageDigest.isEqual(expectedSig.toByteArray(StandardCharsets.UTF_8), parts[2].toByteArray(StandardCharsets.UTF_8))) {
            throw unauthorized("Invalid authentication token signature.")
        }

        val payloadJson = String(urlDecoder.decode(parts[1]), StandardCharsets.UTF_8)
        val exp = extractLongClaim(payloadJson, "exp") ?: throw unauthorized("Token missing expiration.")
        if (Instant.now().epochSecond >= exp) {
            throw unauthorized("Authentication token has expired.")
        }

        val sub = extractStringClaim(payloadJson, "sub") ?: throw unauthorized("Token missing subject.")
        return try {
            UUID.fromString(sub)
        } catch (_: IllegalArgumentException) {
            throw unauthorized("Invalid token subject.")
        }
    }

    private fun sign(data: String): String {
        val mac = Mac.getInstance("HmacSHA256")
        mac.init(SecretKeySpec(secret.toByteArray(StandardCharsets.UTF_8), "HmacSHA256"))
        return urlEncoder.encodeToString(mac.doFinal(data.toByteArray(StandardCharsets.UTF_8)))
    }

    private fun escapeJson(value: String): String =
        value.replace("\\", "\\\\").replace("\"", "\\\"")

    private fun extractStringClaim(json: String, name: String): String? =
        Regex(""""$name"\s*:\s*"([^"]+)"""").find(json)?.groupValues?.get(1)

    private fun extractLongClaim(json: String, name: String): Long? =
        Regex(""""$name"\s*:\s*(\d+)""").find(json)?.groupValues?.get(1)?.toLongOrNull()

    private fun unauthorized(message: String) = ApiException(401, "Unauthorized", message)
}
