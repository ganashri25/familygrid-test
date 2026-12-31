package com.familygrid.api.repositories

import com.familygrid.api.models.*
import org.springframework.jdbc.core.JdbcTemplate
import org.springframework.jdbc.core.RowMapper
import org.springframework.stereotype.Repository
import java.math.BigDecimal
import java.sql.Date
import java.sql.ResultSet
import java.sql.Timestamp
import java.time.Instant
import java.time.LocalDate
import java.util.UUID

private fun ResultSet.getUuidOrNull(col: String): UUID? = getObject(col, UUID::class.java)
private fun ResultSet.getLocalDateOrNull(col: String): LocalDate? = getDate(col)?.toLocalDate()
private fun ResultSet.getInstant(col: String): Instant = getTimestamp(col).toInstant()

@Repository
class UserRepository(private val jdbc: JdbcTemplate) {
    private val mapper = RowMapper { rs, _ ->
        UserResponse(
            id = rs.getObject("id", UUID::class.java),
            email = rs.getString("email"),
            fullName = rs.getString("full_name"),
            role = rs.getString("role"),
            isActive = rs.getBoolean("is_active"),
            createdAt = rs.getInstant("created_at"),
            updatedAt = rs.getInstant("updated_at"),
        )
    }

    fun findAll(): List<UserResponse> =
        jdbc.query("SELECT id, email, full_name, role, is_active, created_at, updated_at FROM users ORDER BY created_at DESC", mapper)

    fun findById(id: UUID): UserResponse? =
        jdbc.query("SELECT id, email, full_name, role, is_active, created_at, updated_at FROM users WHERE id = ?", mapper, id).firstOrNull()

    fun create(email: String, passwordHash: String, fullName: String, role: String): UserResponse =
        jdbc.queryForObject(
            """
            INSERT INTO users (email, password_hash, full_name, role)
            VALUES (?, ?, ?, ?)
            RETURNING id, email, full_name, role, is_active, created_at, updated_at
            """.trimIndent(),
            mapper, email, passwordHash, fullName, role
        )!!

    fun update(id: UUID, fullName: String, role: String, isActive: Boolean): UserResponse? =
        jdbc.query(
            """
            UPDATE users
            SET full_name = ?, role = ?, is_active = ?
            WHERE id = ?
            RETURNING id, email, full_name, role, is_active, created_at, updated_at
            """.trimIndent(),
            mapper, fullName, role, isActive, id
        ).firstOrNull()

    fun delete(id: UUID): Boolean =
        jdbc.update("DELETE FROM users WHERE id = ?", id) > 0
}

@Repository
class FamilyMemberRepository(private val jdbc: JdbcTemplate) {
    private val mapper = RowMapper { rs, _ ->
        FamilyMemberResponse(
            id = rs.getObject("id", UUID::class.java),
            userId = rs.getObject("user_id", UUID::class.java),
            fullName = rs.getString("full_name"),
            relationship = rs.getString("relationship"),
            dateOfBirth = rs.getLocalDateOrNull("date_of_birth"),
            gender = rs.getString("gender"),
            avatarUrl = rs.getString("avatar_url"),
            createdAt = rs.getInstant("created_at"),
            updatedAt = rs.getInstant("updated_at"),
        )
    }

    fun findAll(userId: UUID?): List<FamilyMemberResponse> =
        if (userId != null) {
            jdbc.query("SELECT * FROM family_members WHERE user_id = ? ORDER BY created_at DESC", mapper, userId)
        } else {
            jdbc.query("SELECT * FROM family_members ORDER BY created_at DESC", mapper)
        }

    fun findById(id: UUID): FamilyMemberResponse? =
        jdbc.query("SELECT * FROM family_members WHERE id = ?", mapper, id).firstOrNull()

    fun create(req: CreateFamilyMemberRequest): FamilyMemberResponse =
        jdbc.queryForObject(
            """
            INSERT INTO family_members (user_id, full_name, relationship, date_of_birth, gender, avatar_url)
            VALUES (?, ?, ?, ?, ?, ?)
            RETURNING *
            """.trimIndent(),
            mapper, req.userId, req.fullName, req.relationship,
            req.dateOfBirth?.let(Date::valueOf), req.gender, req.avatarUrl
        )!!

    fun update(id: UUID, req: UpdateFamilyMemberRequest): FamilyMemberResponse? =
        jdbc.query(
            """
            UPDATE family_members
            SET full_name = ?, relationship = ?, date_of_birth = ?, gender = ?, avatar_url = ?
            WHERE id = ?
            RETURNING *
            """.trimIndent(),
            mapper, req.fullName, req.relationship,
            req.dateOfBirth?.let(Date::valueOf), req.gender, req.avatarUrl, id
        ).firstOrNull()

    fun delete(id: UUID): Boolean =
        jdbc.update("DELETE FROM family_members WHERE id = ?", id) > 0
}

@Repository
class MeasurementRepository(private val jdbc: JdbcTemplate) {
    private val mapper = RowMapper { rs, _ ->
        MeasurementResponse(
            id = rs.getObject("id", UUID::class.java),
            familyMemberId = rs.getObject("family_member_id", UUID::class.java),
            category = rs.getString("category"),
            measurementValue = rs.getBigDecimal("measurement_value"),
            unit = rs.getString("unit"),
            measuredAt = rs.getInstant("measured_at"),
            createdAt = rs.getInstant("created_at"),
            updatedAt = rs.getInstant("updated_at"),
        )
    }

    fun findAll(familyMemberId: UUID?): List<MeasurementResponse> =
        if (familyMemberId != null) {
            jdbc.query("SELECT * FROM measurements WHERE family_member_id = ? ORDER BY measured_at DESC", mapper, familyMemberId)
        } else {
            jdbc.query("SELECT * FROM measurements ORDER BY measured_at DESC", mapper)
        }

    fun findById(id: UUID): MeasurementResponse? =
        jdbc.query("SELECT * FROM measurements WHERE id = ?", mapper, id).firstOrNull()

    fun create(req: CreateMeasurementRequest, value: BigDecimal, unit: String, measuredAt: Instant): MeasurementResponse =
        jdbc.queryForObject(
            """
            INSERT INTO measurements (family_member_id, category, measurement_value, unit, measured_at)
            VALUES (?, ?, ?, ?, ?)
            RETURNING *
            """.trimIndent(),
            mapper, req.familyMemberId, req.category, value, unit, Timestamp.from(measuredAt)
        )!!

    fun update(id: UUID, category: String, value: BigDecimal, unit: String, measuredAt: Instant?): MeasurementResponse? =
        jdbc.query(
            """
            UPDATE measurements
            SET category = ?, measurement_value = ?, unit = ?, measured_at = COALESCE(?, measured_at)
            WHERE id = ?
            RETURNING *
            """.trimIndent(),
            mapper, category, value, unit, measuredAt?.let(Timestamp::from), id
        ).firstOrNull()

    fun delete(id: UUID): Boolean =
        jdbc.update("DELETE FROM measurements WHERE id = ?", id) > 0
}

@Repository
class BrandRepository(private val jdbc: JdbcTemplate) {
    private val mapper = RowMapper { rs, _ ->
        BrandResponse(
            id = rs.getObject("id", UUID::class.java),
            userId = rs.getUuidOrNull("user_id"),
            name = rs.getString("name"),
            category = rs.getString("category"),
            websiteUrl = rs.getString("website_url"),
            createdAt = rs.getInstant("created_at"),
            updatedAt = rs.getInstant("updated_at"),
        )
    }

    fun findAll(userId: UUID?): List<BrandResponse> =
        if (userId != null) {
            jdbc.query("SELECT * FROM brands WHERE user_id = ? OR user_id IS NULL ORDER BY LOWER(name)", mapper, userId)
        } else {
            jdbc.query("SELECT * FROM brands ORDER BY LOWER(name)", mapper)
        }

    fun findById(id: UUID): BrandResponse? =
        jdbc.query("SELECT * FROM brands WHERE id = ?", mapper, id).firstOrNull()

    fun create(req: CreateBrandRequest): BrandResponse =
        jdbc.queryForObject(
            """
            INSERT INTO brands (user_id, name, category, website_url)
            VALUES (?, ?, ?, ?)
            RETURNING *
            """.trimIndent(),
            mapper, req.userId, req.name, req.category, req.websiteUrl
        )!!

    fun update(id: UUID, req: UpdateBrandRequest): BrandResponse? =
        jdbc.query(
            """
            UPDATE brands
            SET name = ?, category = ?, website_url = ?
            WHERE id = ?
            RETURNING *
            """.trimIndent(),
            mapper, req.name, req.category, req.websiteUrl, id
        ).firstOrNull()

    fun delete(id: UUID): Boolean =
        jdbc.update("DELETE FROM brands WHERE id = ?", id) > 0
}

@Repository
class SizeRepository(private val jdbc: JdbcTemplate) {
    private val mapper = RowMapper { rs, _ ->
        SizeResponse(
            id = rs.getObject("id", UUID::class.java),
            familyMemberId = rs.getObject("family_member_id", UUID::class.java),
            brandId = rs.getUuidOrNull("brand_id"),
            itemType = rs.getString("item_type"),
            sizeLabel = rs.getString("size_label"),
            fitNotes = rs.getString("fit_notes"),
            createdAt = rs.getInstant("created_at"),
            updatedAt = rs.getInstant("updated_at"),
        )
    }

    fun findAll(familyMemberId: UUID?): List<SizeResponse> =
        if (familyMemberId != null) {
            jdbc.query("SELECT * FROM sizes WHERE family_member_id = ? ORDER BY created_at DESC", mapper, familyMemberId)
        } else {
            jdbc.query("SELECT * FROM sizes ORDER BY created_at DESC", mapper)
        }

    fun findById(id: UUID): SizeResponse? =
        jdbc.query("SELECT * FROM sizes WHERE id = ?", mapper, id).firstOrNull()

    fun create(req: CreateSizeRequest): SizeResponse =
        jdbc.queryForObject(
            """
            INSERT INTO sizes (family_member_id, brand_id, item_type, size_label, fit_notes)
            VALUES (?, ?, ?, ?, ?)
            RETURNING *
            """.trimIndent(),
            mapper, req.familyMemberId, req.brandId, req.itemType, req.sizeLabel, req.fitNotes
        )!!

    fun update(id: UUID, req: UpdateSizeRequest): SizeResponse? =
        jdbc.query(
            """
            UPDATE sizes
            SET brand_id = ?, item_type = ?, size_label = ?, fit_notes = ?
            WHERE id = ?
            RETURNING *
            """.trimIndent(),
            mapper, req.brandId, req.itemType, req.sizeLabel, req.fitNotes, id
        ).firstOrNull()

    fun delete(id: UUID): Boolean =
        jdbc.update("DELETE FROM sizes WHERE id = ?", id) > 0
}

@Repository
class PurchaseRepository(private val jdbc: JdbcTemplate) {
    private val mapper = RowMapper { rs, _ ->
        PurchaseResponse(
            id = rs.getObject("id", UUID::class.java),
            familyMemberId = rs.getObject("family_member_id", UUID::class.java),
            brandId = rs.getUuidOrNull("brand_id"),
            sizeId = rs.getUuidOrNull("size_id"),
            itemName = rs.getString("item_name"),
            sizePurchased = rs.getString("size_purchased"),
            price = rs.getBigDecimal("price"),
            currency = rs.getString("currency").trim(),
            storeName = rs.getString("store_name"),
            purchasedAt = rs.getDate("purchased_at").toLocalDate(),
            createdAt = rs.getInstant("created_at"),
            updatedAt = rs.getInstant("updated_at"),
        )
    }

    fun findAll(familyMemberId: UUID?): List<PurchaseResponse> =
        if (familyMemberId != null) {
            jdbc.query("SELECT * FROM purchases WHERE family_member_id = ? ORDER BY purchased_at DESC", mapper, familyMemberId)
        } else {
            jdbc.query("SELECT * FROM purchases ORDER BY purchased_at DESC", mapper)
        }

    fun findById(id: UUID): PurchaseResponse? =
        jdbc.query("SELECT * FROM purchases WHERE id = ?", mapper, id).firstOrNull()

    fun create(req: CreatePurchaseRequest, currency: String, purchasedAt: LocalDate): PurchaseResponse =
        jdbc.queryForObject(
            """
            INSERT INTO purchases (family_member_id, brand_id, size_id, item_name, size_purchased, price, currency, store_name, purchased_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            RETURNING *
            """.trimIndent(),
            mapper, req.familyMemberId, req.brandId, req.sizeId, req.itemName,
            req.sizePurchased, req.price, currency, req.storeName, Date.valueOf(purchasedAt)
        )!!

    fun update(id: UUID, req: UpdatePurchaseRequest, currency: String, purchasedAt: LocalDate?): PurchaseResponse? =
        jdbc.query(
            """
            UPDATE purchases
            SET brand_id = ?, size_id = ?, item_name = ?, size_purchased = ?, price = ?, currency = ?, store_name = ?, purchased_at = COALESCE(?, purchased_at)
            WHERE id = ?
            RETURNING *
            """.trimIndent(),
            mapper, req.brandId, req.sizeId, req.itemName, req.sizePurchased,
            req.price, currency, req.storeName, purchasedAt?.let(Date::valueOf), id
        ).firstOrNull()

    fun delete(id: UUID): Boolean =
        jdbc.update("DELETE FROM purchases WHERE id = ?", id) > 0
}

@Repository
class NoteRepository(private val jdbc: JdbcTemplate) {
    private val mapper = RowMapper { rs, _ ->
        NoteResponse(
            id = rs.getObject("id", UUID::class.java),
            userId = rs.getObject("user_id", UUID::class.java),
            familyMemberId = rs.getUuidOrNull("family_member_id"),
            brandId = rs.getUuidOrNull("brand_id"),
            purchaseId = rs.getUuidOrNull("purchase_id"),
            title = rs.getString("title"),
            content = rs.getString("content"),
            createdAt = rs.getInstant("created_at"),
            updatedAt = rs.getInstant("updated_at"),
        )
    }

    fun findAll(userId: UUID?, familyMemberId: UUID?): List<NoteResponse> = when {
        userId != null && familyMemberId != null ->
            jdbc.query("SELECT * FROM notes WHERE user_id = ? AND family_member_id = ? ORDER BY updated_at DESC", mapper, userId, familyMemberId)
        userId != null ->
            jdbc.query("SELECT * FROM notes WHERE user_id = ? ORDER BY updated_at DESC", mapper, userId)
        familyMemberId != null ->
            jdbc.query("SELECT * FROM notes WHERE family_member_id = ? ORDER BY updated_at DESC", mapper, familyMemberId)
        else ->
            jdbc.query("SELECT * FROM notes ORDER BY updated_at DESC", mapper)
    }

    fun findById(id: UUID): NoteResponse? =
        jdbc.query("SELECT * FROM notes WHERE id = ?", mapper, id).firstOrNull()

    fun create(req: CreateNoteRequest): NoteResponse =
        jdbc.queryForObject(
            """
            INSERT INTO notes (user_id, family_member_id, brand_id, purchase_id, title, content)
            VALUES (?, ?, ?, ?, ?, ?)
            RETURNING *
            """.trimIndent(),
            mapper, req.userId, req.familyMemberId, req.brandId, req.purchaseId, req.title, req.content
        )!!

    fun update(id: UUID, req: UpdateNoteRequest): NoteResponse? =
        jdbc.query(
            """
            UPDATE notes
            SET family_member_id = ?, brand_id = ?, purchase_id = ?, title = ?, content = ?
            WHERE id = ?
            RETURNING *
            """.trimIndent(),
            mapper, req.familyMemberId, req.brandId, req.purchaseId, req.title, req.content, id
        ).firstOrNull()

    fun delete(id: UUID): Boolean =
        jdbc.update("DELETE FROM notes WHERE id = ?", id) > 0
}
