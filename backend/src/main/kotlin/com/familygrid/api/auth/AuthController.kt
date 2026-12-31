package com.familygrid.api.auth

import com.familygrid.api.models.UserResponse
import org.springframework.http.HttpStatus
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.*

@RestController
@RequestMapping("/api/auth")
class AuthController(private val service: AuthService) {

    @PostMapping("/signup")
    fun signup(@RequestBody req: SignupRequest): ResponseEntity<AuthResponse> =
        ResponseEntity.status(HttpStatus.CREATED).body(service.signup(req))

    @PostMapping("/login")
    fun login(@RequestBody req: LoginRequest): AuthResponse =
        service.login(req)

    @PostMapping("/logout")
    fun logout(): MessageResponse =
        service.logout()

    @PostMapping("/forgot-password")
    fun forgotPassword(@RequestBody req: ForgotPasswordRequest): MessageResponse =
        service.forgotPassword(req)

    @PostMapping("/reset-password")
    fun resetPassword(@RequestBody req: ResetPasswordRequest): MessageResponse =
        service.resetPassword(req)

    @PostMapping("/change-password")
    fun changePassword(
        @RequestHeader(value = "Authorization", required = false) authorization: String?,
        @RequestBody req: ChangePasswordRequest,
    ): MessageResponse = service.changePassword(authorization, req)

    @GetMapping("/me")
    fun me(@RequestHeader(value = "Authorization", required = false) authorization: String?): UserResponse =
        service.getCurrentUser(authorization)
}
