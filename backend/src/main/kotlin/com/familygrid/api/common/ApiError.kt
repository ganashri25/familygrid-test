package com.familygrid.api.common

import java.time.Instant

data class ApiError(
    val status: Int,
    val error: String,
    val message: String,
    val details: List<String> = emptyList(),
    val timestamp: Instant = Instant.now(),
)

open class ApiException(
    val status: Int,
    val error: String,
    override val message: String,
    val details: List<String> = emptyList(),
) : RuntimeException(message)

class NotFoundException(message: String) : ApiException(404, "Not Found", message)

class BadRequestException(message: String, details: List<String> = emptyList()) :
    ApiException(400, "Bad Request", message, details)

class ConflictException(message: String) : ApiException(409, "Conflict", message)
