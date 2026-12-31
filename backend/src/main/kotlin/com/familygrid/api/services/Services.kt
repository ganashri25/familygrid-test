package com.familygrid.api.services

import com.familygrid.api.common.BadRequestException
import com.familygrid.api.common.NotFoundException
import com.familygrid.api.common.Validation
import com.familygrid.api.models.*
import com.familygrid.api.repositories.*
import org.springframework.stereotype.Service
import java.security.MessageDigest
import java.security.SecureRandom
import java.time.Instant
import java.time.LocalDate
import java.util.Base64
import java.util.UUID

private fun hashPassword(raw: String): String {
    val salt = ByteArray(16).also { SecureRandom().nextBytes(it) }
    val digest = MessageDigest.getInstance("SHA-256").apply {
        update(salt)
        update(raw.toByteArray(Charsets.UTF_8))
    }.digest()
    val enc = Base64.getEncoder()
    return "sha256:${enc.encodeToString(salt)}:${enc.encodeToString(digest)}"
}

@Service
class UserService(private val repo: UserRepository) {
    fun list(): List<UserResponse> = repo.findAll()

    fun get(id: UUID): UserResponse =
        repo.findById(id) ?: throw NotFoundException("User $id not found.")

    fun create(req: CreateUserRequest): UserResponse {
        val email = Validation.requireEmail(req.email)
        val fullName = Validation.requireNotBlank(req.fullName, "fullName")
        val role = Validation.requireRole(req.role)
        if (req.password.length < 8) {
            throw BadRequestException("password must be at least 8 characters long.")
        }
        return repo.create(email, hashPassword(req.password), fullName, role)
    }

    fun update(id: UUID, req: UpdateUserRequest): UserResponse {
        val fullName = Validation.requireNotBlank(req.fullName, "fullName")
        val role = Validation.requireRole(req.role)
        return repo.update(id, fullName, role, req.isActive)
            ?: throw NotFoundException("User $id not found.")
    }

    fun delete(id: UUID) {
        if (!repo.delete(id)) throw NotFoundException("User $id not found.")
    }
}

@Service
class FamilyMemberService(private val repo: FamilyMemberRepository) {
    fun list(userId: UUID?): List<FamilyMemberResponse> = repo.findAll(userId)

    fun get(id: UUID): FamilyMemberResponse =
        repo.findById(id) ?: throw NotFoundException("Family member $id not found.")

    fun create(req: CreateFamilyMemberRequest): FamilyMemberResponse {
        val clean = req.copy(
            fullName = Validation.requireNotBlank(req.fullName, "fullName"),
            relationship = Validation.requireNotBlank(req.relationship, "relationship"),
            dateOfBirth = Validation.requirePastOrToday(req.dateOfBirth, "dateOfBirth"),
        )
        return repo.create(clean)
    }

    fun update(id: UUID, req: UpdateFamilyMemberRequest): FamilyMemberResponse {
        val clean = req.copy(
            fullName = Validation.requireNotBlank(req.fullName, "fullName"),
            relationship = Validation.requireNotBlank(req.relationship, "relationship"),
            dateOfBirth = Validation.requirePastOrToday(req.dateOfBirth, "dateOfBirth"),
        )
        return repo.update(id, clean) ?: throw NotFoundException("Family member $id not found.")
    }

    fun delete(id: UUID) {
        if (!repo.delete(id)) throw NotFoundException("Family member $id not found.")
    }
}

@Service
class MeasurementService(private val repo: MeasurementRepository) {
    fun list(familyMemberId: UUID?): List<MeasurementResponse> = repo.findAll(familyMemberId)

    fun get(id: UUID): MeasurementResponse =
        repo.findById(id) ?: throw NotFoundException("Measurement $id not found.")

    fun create(req: CreateMeasurementRequest): MeasurementResponse {
        val category = Validation.requireNotBlank(req.category, "category")
        val value = Validation.requirePositive(req.measurementValue, "measurementValue")
        val unit = Validation.requireUnit(req.unit)
        val measuredAt = req.measuredAt ?: Instant.now()
        return repo.create(req.copy(category = category), value, unit, measuredAt)
    }

    fun update(id: UUID, req: UpdateMeasurementRequest): MeasurementResponse {
        val category = Validation.requireNotBlank(req.category, "category")
        val value = Validation.requirePositive(req.measurementValue, "measurementValue")
        val unit = Validation.requireUnit(req.unit)
        return repo.update(id, category, value, unit, req.measuredAt)
            ?: throw NotFoundException("Measurement $id not found.")
    }

    fun delete(id: UUID) {
        if (!repo.delete(id)) throw NotFoundException("Measurement $id not found.")
    }
}

@Service
class BrandService(private val repo: BrandRepository) {
    fun list(userId: UUID?): List<BrandResponse> = repo.findAll(userId)

    fun get(id: UUID): BrandResponse =
        repo.findById(id) ?: throw NotFoundException("Brand $id not found.")

    fun create(req: CreateBrandRequest): BrandResponse =
        repo.create(req.copy(name = Validation.requireNotBlank(req.name, "name")))

    fun update(id: UUID, req: UpdateBrandRequest): BrandResponse =
        repo.update(id, req.copy(name = Validation.requireNotBlank(req.name, "name")))
            ?: throw NotFoundException("Brand $id not found.")

    fun delete(id: UUID) {
        if (!repo.delete(id)) throw NotFoundException("Brand $id not found.")
    }
}

@Service
class SizeService(private val repo: SizeRepository) {
    fun list(familyMemberId: UUID?): List<SizeResponse> = repo.findAll(familyMemberId)

    fun get(id: UUID): SizeResponse =
        repo.findById(id) ?: throw NotFoundException("Size $id not found.")

    fun create(req: CreateSizeRequest): SizeResponse =
        repo.create(
            req.copy(
                itemType = Validation.requireNotBlank(req.itemType, "itemType"),
                sizeLabel = Validation.requireNotBlank(req.sizeLabel, "sizeLabel"),
            )
        )

    fun update(id: UUID, req: UpdateSizeRequest): SizeResponse =
        repo.update(
            id,
            req.copy(
                itemType = Validation.requireNotBlank(req.itemType, "itemType"),
                sizeLabel = Validation.requireNotBlank(req.sizeLabel, "sizeLabel"),
            )
        ) ?: throw NotFoundException("Size $id not found.")

    fun delete(id: UUID) {
        if (!repo.delete(id)) throw NotFoundException("Size $id not found.")
    }
}

@Service
class PurchaseService(private val repo: PurchaseRepository) {
    fun list(familyMemberId: UUID?): List<PurchaseResponse> = repo.findAll(familyMemberId)

    fun get(id: UUID): PurchaseResponse =
        repo.findById(id) ?: throw NotFoundException("Purchase $id not found.")

    fun create(req: CreatePurchaseRequest): PurchaseResponse {
        val itemName = Validation.requireNotBlank(req.itemName, "itemName")
        val price = Validation.requireNonNegative(req.price, "price")
        val currency = Validation.requireCurrency(req.currency)
        val purchasedAt = req.purchasedAt ?: LocalDate.now()
        return repo.create(req.copy(itemName = itemName, price = price), currency, purchasedAt)
    }

    fun update(id: UUID, req: UpdatePurchaseRequest): PurchaseResponse {
        val itemName = Validation.requireNotBlank(req.itemName, "itemName")
        val price = Validation.requireNonNegative(req.price, "price")
        val currency = Validation.requireCurrency(req.currency)
        return repo.update(id, req.copy(itemName = itemName, price = price), currency, req.purchasedAt)
            ?: throw NotFoundException("Purchase $id not found.")
    }

    fun delete(id: UUID) {
        if (!repo.delete(id)) throw NotFoundException("Purchase $id not found.")
    }
}

@Service
class NoteService(private val repo: NoteRepository) {
    fun list(userId: UUID?, familyMemberId: UUID?): List<NoteResponse> = repo.findAll(userId, familyMemberId)

    fun get(id: UUID): NoteResponse =
        repo.findById(id) ?: throw NotFoundException("Note $id not found.")

    fun create(req: CreateNoteRequest): NoteResponse =
        repo.create(req.copy(content = Validation.requireNotBlank(req.content, "content")))

    fun update(id: UUID, req: UpdateNoteRequest): NoteResponse =
        repo.update(id, req.copy(content = Validation.requireNotBlank(req.content, "content")))
            ?: throw NotFoundException("Note $id not found.")

    fun delete(id: UUID) {
        if (!repo.delete(id)) throw NotFoundException("Note $id not found.")
    }
}
