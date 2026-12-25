package PharmaConnect.controller;

import PharmaConnect.entity.Medicine;
import PharmaConnect.repository.MedicineRepository;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/medicines")
public class MedicineController {

    private final MedicineRepository repository;

    public MedicineController(MedicineRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public List<Medicine> getAllMedicines() {
        return repository.findAll();
    }

    @GetMapping("/{id}")
    public Medicine getMedicine(@PathVariable Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Medicine not found"
                ));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Medicine addMedicine(@Valid @RequestBody Medicine medicine) {
        medicine.setId(null);
        return repository.save(medicine);
    }

    @PutMapping("/{id}")
    public Medicine updateMedicine(
            @PathVariable Long id,
            @Valid @RequestBody Medicine medicine) {

        Medicine existing = getMedicine(id);

        existing.setName(medicine.getName());
        existing.setDescription(medicine.getDescription());
        existing.setPrice(medicine.getPrice());
        existing.setQuantity(medicine.getQuantity());
        existing.setExpiryDate(medicine.getExpiryDate());

        return repository.save(existing);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteMedicine(@PathVariable Long id) {
        Medicine medicine = getMedicine(id);
        repository.delete(medicine);
    }
} 