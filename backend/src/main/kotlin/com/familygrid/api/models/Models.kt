package com.familygrid.api.models

import java.math.BigDecimal
import java.time.Instant
import java.time.LocalDate
import java.util.UUID

// --- Users ---
data class UserResponse(
    val id: UUID,
    val email: String,
    val fullName: String,
    val role: String,
    val isActive: Boolean,
    val createdAt: Instant,
    val updatedAt: Instant,
)

data class CreateUserRequest(
    val email: String,
    val password: String,
    val fullName: String,
    val role: String = "member",
)

data class UpdateUserRequest(
    val fullName: String,
    val role: String = "member",
    val isActive: Boolean = true,
)

// --- Family Members ---
data class FamilyMemberResponse(
    val id: UUID,
    val userId: UUID,
    val fullName: String,
    val relationship: String,
    val dateOfBirth: LocalDate?,
    val gender: String?,
    val avatarUrl: String?,
    val createdAt: Instant,
    val updatedAt: Instant,
)

data class CreateFamilyMemberRequest(
    val userId: UUID,
    val fullName: String,
    val relationship: String,
    val dateOfBirth: LocalDate? = null,
    val gender: String? = null,
    val avatarUrl: String? = null,
)

data class UpdateFamilyMemberRequest(
    val fullName: String,
    val relationship: String,
    val dateOfBirth: LocalDate? = null,
    val gender: String? = null,
    val avatarUrl: String? = null,
)

// --- Measurements ---
data class MeasurementResponse(
    val id: UUID,
    val familyMemberId: UUID,
    val category: String,
    val measurementValue: BigDecimal,
    val unit: String,
    val measuredAt: Instant,
    val createdAt: Instant,
    val updatedAt: Instant,
)

data class CreateMeasurementRequest(
    val familyMemberId: UUID,
    val category: String,
    val measurementValue: BigDecimal,
    val unit: String,
    val measuredAt: Instant? = null,
)

data class UpdateMeasurementRequest(
    val category: String,
    val measurementValue: BigDecimal,
    val unit: String,
    val measuredAt: Instant? = null,
)

// --- Brands ---
data class BrandResponse(
    val id: UUID,
    val userId: UUID?,
    val name: String,
    val category: String?,
    val websiteUrl: String?,
    val createdAt: Instant,
    val updatedAt: Instant,
)

data class CreateBrandRequest(
    val userId: UUID? = null,
    val name: String,
    val category: String? = null,
    val websiteUrl: String? = null,
)

data class UpdateBrandRequest(
    val name: String,
    val category: String? = null,
    val websiteUrl: String? = null,
)

// --- Sizes ---
data class SizeResponse(
    val id: UUID,
    val familyMemberId: UUID,
    val brandId: UUID?,
    val itemType: String,
    val sizeLabel: String,
    val fitNotes: String?,
    val createdAt: Instant,
    val updatedAt: Instant,
)

data class CreateSizeRequest(
    val familyMemberId: UUID,
    val brandId: UUID? = null,
    val itemType: String,
    val sizeLabel: String,
    val fitNotes: String? = null,
)

data class UpdateSizeRequest(
    val brandId: UUID? = null,
    val itemType: String,
    val sizeLabel: String,
    val fitNotes: String? = null,
)

// --- Purchases ---
data class PurchaseResponse(
    val id: UUID,
    val familyMemberId: UUID,
    val brandId: UUID?,
    val sizeId: UUID?,
    val itemName: String,
    val sizePurchased: String?,
    val price: BigDecimal?,
    val currency: String,
    val storeName: String?,
    val purchasedAt: LocalDate,
    val createdAt: Instant,
    val updatedAt: Instant,
)

data class CreatePurchaseRequest(
    val familyMemberId: UUID,
    val brandId: UUID? = null,
    val sizeId: UUID? = null,
    val itemName: String,
    val sizePurchased: String? = null,
    val price: BigDecimal? = null,
    val currency: String = "USD",
    val storeName: String? = null,
    val purchasedAt: LocalDate? = null,
)

data class UpdatePurchaseRequest(
    val brandId: UUID? = null,
    val sizeId: UUID? = null,
    val itemName: String,
    val sizePurchased: String? = null,
    val price: BigDecimal? = null,
    val currency: String = "USD",
    val storeName: String? = null,
    val purchasedAt: LocalDate? = null,
)

// --- Notes ---
data class NoteResponse(
    val id: UUID,
    val userId: UUID,
    val familyMemberId: UUID?,
    val brandId: UUID?,
    val purchaseId: UUID?,
    val title: String?,
    val content: String,
    val createdAt: Instant,
    val updatedAt: Instant,
)

data class CreateNoteRequest(
    val userId: UUID,
    val familyMemberId: UUID? = null,
    val brandId: UUID? = null,
    val purchaseId: UUID? = null,
    val title: String? = null,
    val content: String,
)

data class UpdateNoteRequest(
    val familyMemberId: UUID? = null,
    val brandId: UUID? = null,
    val purchaseId: UUID? = null,
    val title: String? = null,
    val content: String,
)
