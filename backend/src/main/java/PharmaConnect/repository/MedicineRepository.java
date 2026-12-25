package PharmaConnect.repository;
import PharmaConnect.entity.Medicine;
import org.springframework.data.jpa.repository.JpaRepository;
public interface MedicineRepository extends JpaRepository<Medicine,Long> {}
