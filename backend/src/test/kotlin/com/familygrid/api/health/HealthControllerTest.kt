package com.familygrid.api.health

import org.junit.jupiter.api.Assertions.assertEquals
import org.junit.jupiter.api.Test
import org.mockito.Mockito.`when`
import org.mockito.Mockito.mock
import org.springframework.http.HttpStatus
import org.springframework.jdbc.CannotGetJdbcConnectionException
import org.springframework.jdbc.core.JdbcTemplate

class HealthControllerTest {
    @Test
    fun `reports API and database as up when database responds`() {
        val jdbcTemplate = mock(JdbcTemplate::class.java)
        `when`(jdbcTemplate.queryForObject("SELECT 1", Int::class.javaObjectType)).thenReturn(1)

        val response = HealthController(jdbcTemplate).health()

        assertEquals(HttpStatus.OK, response.statusCode)
        assertEquals(HealthResponse(status = "UP", database = "UP"), response.body)
    }

    @Test
    fun `reports service unavailable when database connection fails`() {
        val jdbcTemplate = mock(JdbcTemplate::class.java)
        `when`(jdbcTemplate.queryForObject("SELECT 1", Int::class.javaObjectType))
            .thenThrow(CannotGetJdbcConnectionException("Database unavailable"))

        val response = HealthController(jdbcTemplate).health()

        assertEquals(HttpStatus.SERVICE_UNAVAILABLE, response.statusCode)
        assertEquals(HealthResponse(status = "DOWN", database = "DOWN"), response.body)
    }
}
