package com.familygrid.api.common

import java.math.BigDecimal
import java.time.LocalDate

object Validation {
    private val ALLOWED_ROLES = setOf("owner", "admin", "member")
    private val ALLOWED_UNITS = setOf("cm", "in", "mm", "kg", "lb", "eu", "us", "uk")

    fun requireNotBlank(value: String, field: String): String {
        val trimmed = value.trim()
        if (trimmed.isEmpty()) throw BadRequestException("$field must not be blank.")
        return trimmed
    }

    fun requireEmail(value: String): String {
        val normalized = value.trim().lowercase()
        if (!normalized.contains("@") || normalized.startsWith("@") || normalized.endsWith("@")) {
            throw BadRequestException("A valid email address is required.")
        }
        return normalized
    }

    fun requireRole(value: String): String {
        val normalized = value.trim().lowercase()
        if (normalized !in ALLOWED_ROLES) {
            throw BadRequestException("role must be one of: ${ALLOWED_ROLES.joinToString(", ")}.")
        }
        return normalized
    }

    fun requireUnit(value: String): String {
        val normalized = value.trim().lowercase()
        if (normalized !in ALLOWED_UNITS) {
            throw BadRequestException("unit must be one of: ${ALLOWED_UNITS.joinToString(", ")}.")
        }
        return normalized
    }

    fun requirePositive(value: BigDecimal, field: String): BigDecimal {
        if (value <= BigDecimal.ZERO) throw BadRequestException("$field must be greater than zero.")
        return value
    }

    fun requireNonNegative(value: BigDecimal?, field: String): BigDecimal? {
        if (value != null && value < BigDecimal.ZERO) {
            throw BadRequestException("$field must be zero or greater.")
        }
        return value
    }

    fun requirePastOrToday(date: LocalDate?, field: String): LocalDate? {
        if (date != null && date.isAfter(LocalDate.now())) {
            throw BadRequestException("$field cannot be in the future.")
        }
        return date
    }

    fun requireCurrency(value: String): String {
        val normalized = value.trim().uppercase()
        if (normalized.length != 3) throw BadRequestException("currency must be a 3-letter ISO code.")
        return normalized
    }
}
