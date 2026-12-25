package PharmaConnect.entity;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.time.LocalDate;
@Entity
public class Medicine {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @NotBlank private String name;
 private String description;
 @PositiveOrZero private double price;
 @PositiveOrZero private int quantity;
 private LocalDate expiryDate;
 public Medicine() {}
 public Long getId(){return id;} public void setId(Long id){this.id=id;}
 public String getName(){return name;} public void setName(String name){this.name=name;}
 public String getDescription(){return description;} public void setDescription(String description){this.description=description;}
 public double getPrice(){return price;} public void setPrice(double price){this.price=price;}
 public int getQuantity(){return quantity;} public void setQuantity(int quantity){this.quantity=quantity;}
 public LocalDate getExpiryDate(){return expiryDate;} public void setExpiryDate(LocalDate expiryDate){this.expiryDate=expiryDate;}
}
