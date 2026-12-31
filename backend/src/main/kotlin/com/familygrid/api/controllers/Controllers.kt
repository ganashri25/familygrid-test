package com.familygrid.api.controllers

import com.familygrid.api.models.*
import com.familygrid.api.services.*
import org.springframework.http.HttpStatus
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.*
import java.util.UUID

@RestController
@RequestMapping("/api/users")
class UserController(private val service: UserService) {
    @GetMapping
    fun list(): List<UserResponse> = service.list()

    @GetMapping("/{id}")
    fun get(@PathVariable id: UUID): UserResponse = service.get(id)

    @PostMapping
    fun create(@RequestBody req: CreateUserRequest): ResponseEntity<UserResponse> =
        ResponseEntity.status(HttpStatus.CREATED).body(service.create(req))

    @PutMapping("/{id}")
    fun update(@PathVariable id: UUID, @RequestBody req: UpdateUserRequest): UserResponse =
        service.update(id, req)

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    fun delete(@PathVariable id: UUID) = service.delete(id)
}

@RestController
@RequestMapping("/api/family-members")
class FamilyMemberController(private val service: FamilyMemberService) {
    @GetMapping
    fun list(@RequestParam(required = false) userId: UUID?): List<FamilyMemberResponse> =
        service.list(userId)

    @GetMapping("/{id}")
    fun get(@PathVariable id: UUID): FamilyMemberResponse = service.get(id)

    @PostMapping
    fun create(@RequestBody req: CreateFamilyMemberRequest): ResponseEntity<FamilyMemberResponse> =
        ResponseEntity.status(HttpStatus.CREATED).body(service.create(req))

    @PutMapping("/{id}")
    fun update(@PathVariable id: UUID, @RequestBody req: UpdateFamilyMemberRequest): FamilyMemberResponse =
        service.update(id, req)

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    fun delete(@PathVariable id: UUID) = service.delete(id)
}

@RestController
@RequestMapping("/api/measurements")
class MeasurementController(private val service: MeasurementService) {
    @GetMapping
    fun list(@RequestParam(required = false) familyMemberId: UUID?): List<MeasurementResponse> =
        service.list(familyMemberId)

    @GetMapping("/{id}")
    fun get(@PathVariable id: UUID): MeasurementResponse = service.get(id)

    @PostMapping
    fun create(@RequestBody req: CreateMeasurementRequest): ResponseEntity<MeasurementResponse> =
        ResponseEntity.status(HttpStatus.CREATED).body(service.create(req))

    @PutMapping("/{id}")
    fun update(@PathVariable id: UUID, @RequestBody req: UpdateMeasurementRequest): MeasurementResponse =
        service.update(id, req)

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    fun delete(@PathVariable id: UUID) = service.delete(id)
}

@RestController
@RequestMapping("/api/brands")
class BrandController(private val service: BrandService) {
    @GetMapping
    fun list(@RequestParam(required = false) userId: UUID?): List<BrandResponse> =
        service.list(userId)

    @GetMapping("/{id}")
    fun get(@PathVariable id: UUID): BrandResponse = service.get(id)

    @PostMapping
    fun create(@RequestBody req: CreateBrandRequest): ResponseEntity<BrandResponse> =
        ResponseEntity.status(HttpStatus.CREATED).body(service.create(req))

    @PutMapping("/{id}")
    fun update(@PathVariable id: UUID, @RequestBody req: UpdateBrandRequest): BrandResponse =
        service.update(id, req)

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    fun delete(@PathVariable id: UUID) = service.delete(id)
}

@RestController
@RequestMapping("/api/sizes")
class SizeController(private val service: SizeService) {
    @GetMapping
    fun list(@RequestParam(required = false) familyMemberId: UUID?): List<SizeResponse> =
        service.list(familyMemberId)

    @GetMapping("/{id}")
    fun get(@PathVariable id: UUID): SizeResponse = service.get(id)

    @PostMapping
    fun create(@RequestBody req: CreateSizeRequest): ResponseEntity<SizeResponse> =
        ResponseEntity.status(HttpStatus.CREATED).body(service.create(req))

    @PutMapping("/{id}")
    fun update(@PathVariable id: UUID, @RequestBody req: UpdateSizeRequest): SizeResponse =
        service.update(id, req)

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    fun delete(@PathVariable id: UUID) = service.delete(id)
}

@RestController
@RequestMapping("/api/purchases")
class PurchaseController(private val service: PurchaseService) {
    @GetMapping
    fun list(@RequestParam(required = false) familyMemberId: UUID?): List<PurchaseResponse> =
        service.list(familyMemberId)

    @GetMapping("/{id}")
    fun get(@PathVariable id: UUID): PurchaseResponse = service.get(id)

    @PostMapping
    fun create(@RequestBody req: CreatePurchaseRequest): ResponseEntity<PurchaseResponse> =
        ResponseEntity.status(HttpStatus.CREATED).body(service.create(req))

    @PutMapping("/{id}")
    fun update(@PathVariable id: UUID, @RequestBody req: UpdatePurchaseRequest): PurchaseResponse =
        service.update(id, req)

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    fun delete(@PathVariable id: UUID) = service.delete(id)
}

@RestController
@RequestMapping("/api/notes")
class NoteController(private val service: NoteService) {
    @GetMapping
    fun list(
        @RequestParam(required = false) userId: UUID?,
        @RequestParam(required = false) familyMemberId: UUID?,
    ): List<NoteResponse> = service.list(userId, familyMemberId)

    @GetMapping("/{id}")
    fun get(@PathVariable id: UUID): NoteResponse = service.get(id)

    @PostMapping
    fun create(@RequestBody req: CreateNoteRequest): ResponseEntity<NoteResponse> =
        ResponseEntity.status(HttpStatus.CREATED).body(service.create(req))

    @PutMapping("/{id}")
    fun update(@PathVariable id: UUID, @RequestBody req: UpdateNoteRequest): NoteResponse =
        service.update(id, req)

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    fun delete(@PathVariable id: UUID) = service.delete(id)
}
