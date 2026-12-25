package PharmaConnect.entity;
import jakarta.persistence.*;
import java.time.LocalDateTime;
@Entity
@Table(name="customer_orders")
public class CustomerOrder {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 private Long medicineId; private String medicineName; private int quantity; private double totalPrice;
 private String customerName; private LocalDateTime createdAt=LocalDateTime.now();
 public CustomerOrder() {}
 public Long getId(){return id;} public void setId(Long id){this.id=id;}
 public Long getMedicineId(){return medicineId;} public void setMedicineId(Long v){medicineId=v;}
 public String getMedicineName(){return medicineName;} public void setMedicineName(String v){medicineName=v;}
 public int getQuantity(){return quantity;} public void setQuantity(int v){quantity=v;}
 public double getTotalPrice(){return totalPrice;} public void setTotalPrice(double v){totalPrice=v;}
 public String getCustomerName(){return customerName;} public void setCustomerName(String v){customerName=v;}
 public LocalDateTime getCreatedAt(){return createdAt;} public void setCreatedAt(LocalDateTime v){createdAt=v;}

    @Column(nullable = false)
    private String customerEmail;

    private String status = "Pending";

    public String getCustomerEmail() {
        return customerEmail;
    }

    public void setCustomerEmail(String customerEmail) {
        this.customerEmail = customerEmail;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}