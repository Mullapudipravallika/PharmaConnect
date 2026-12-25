package PharmaConnect.controller;

import PharmaConnect.entity.CustomerOrder;
import PharmaConnect.entity.Medicine;
import PharmaConnect.entity.User;
import PharmaConnect.repository.OrderRepository;
import PharmaConnect.repository.UserRepository;

import jakarta.persistence.EntityManager;
import jakarta.persistence.LockModeType;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderRepository orders;
    private final UserRepository users;
    private final EntityManager entityManager;

    public OrderController(
            OrderRepository orders,
            UserRepository users,
            EntityManager entityManager) {

        this.orders = orders;
        this.users = users;
        this.entityManager = entityManager;
    }

    public record OrderRequest(Long medicineId, int quantity) {}

    public record StatusRequest(String status) {}

    @GetMapping
    public List<CustomerOrder> myOrders(Authentication auth) {
        return orders.findByCustomerEmailOrderByIdDesc(
                auth.getName()
        );
    }

    @PostMapping
    @Transactional
    @ResponseStatus(HttpStatus.CREATED)
    public CustomerOrder placeOrder(
            @RequestBody OrderRequest request,
            Authentication auth) {

        if (request.medicineId() == null || request.quantity() <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Invalid order"
            );
        }

        User user = users.findByEmail(auth.getName())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED
                ));

        Medicine medicine = entityManager.find(
                Medicine.class,
                request.medicineId(),
                LockModeType.PESSIMISTIC_WRITE
        );

        if (medicine == null) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Medicine not found"
            );
        }

        if (medicine.getExpiryDate() == null ||
                !medicine.getExpiryDate().isAfter(LocalDate.now())) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Medicine unavailable"
            );
        }

        if (medicine.getQuantity() < request.quantity()) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Insufficient stock"
            );
        }

        medicine.setQuantity(
                medicine.getQuantity() - request.quantity()
        );

        CustomerOrder order = new CustomerOrder();

        order.setMedicineId(medicine.getId());
        order.setMedicineName(medicine.getName());
        order.setQuantity(request.quantity());
        order.setTotalPrice(
                medicine.getPrice() * request.quantity()
        );

        order.setCustomerName(user.getName());
        order.setCustomerEmail(user.getEmail());
        order.setStatus("Pending");

        return orders.save(order);
    }

    @GetMapping("/all")
    public List<CustomerOrder> allOrders(Authentication auth) {
        requirePharmacist(auth);
        return orders.findAll();
    }

    @PatchMapping("/{id}/status")
    @Transactional
    public CustomerOrder updateStatus(
            @PathVariable Long id,
            @RequestBody StatusRequest request,
            Authentication auth) {

        requirePharmacist(auth);

        CustomerOrder order = entityManager.find(
                CustomerOrder.class,
                id,
                LockModeType.PESSIMISTIC_WRITE
        );

        if (order == null) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Order not found"
            );
        }

        boolean allowed =
                ("Pending".equals(order.getStatus()) &&
                 "Confirmed".equals(request.status()))
                ||
                ("Confirmed".equals(order.getStatus()) &&
                 "Completed".equals(request.status()));

        if (!allowed) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Invalid status change"
            );
        }

        order.setStatus(request.status());
        return orders.save(order);
    }

    private void requirePharmacist(Authentication auth) {

        boolean allowed = auth != null &&
                auth.getAuthorities().stream().anyMatch(
                        authority -> "ROLE_PHARMACIST".equals(
                                authority.getAuthority()
                        )
                );

        if (!allowed) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN
            );
        }
    }
} 