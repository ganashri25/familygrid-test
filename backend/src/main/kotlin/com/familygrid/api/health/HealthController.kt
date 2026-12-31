package com.familygrid.api.health

import org.slf4j.LoggerFactory
import org.springframework.dao.DataAccessException
import org.springframework.http.HttpStatus
import org.springframework.http.ResponseEntity
import org.springframework.jdbc.core.JdbcTemplate
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController

@RestController
@RequestMapping("/api")
class HealthController(
    private val jdbcTemplate: JdbcTemplate,
) {
    @GetMapping("/health")
    fun health(): ResponseEntity<HealthResponse> =
        try {
            jdbcTemplate.queryForObject("SELECT 1", Int::class.javaObjectType)
            ResponseEntity.ok(HealthResponse(status = "UP", database = "UP"))
        } catch (exception: DataAccessException) {
            logger.warn("Database health check failed", exception)
            ResponseEntity
                .status(HttpStatus.SERVICE_UNAVAILABLE)
                .body(HealthResponse(status = "DOWN", database = "DOWN"))
        }

    private companion object {
        val logger = LoggerFactory.getLogger(HealthController::class.java)
    }
}

data class HealthResponse(
    val status: String,
    val database: String,
)
