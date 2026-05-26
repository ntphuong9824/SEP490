package fa.traning.carebridge.repository;

import fa.traning.carebridge.entity.Doctor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface DoctorRepository extends JpaRepository<Doctor, Long> {
    List<Doctor> findByClinic_Id(Long clinicId);
    Optional<Doctor> findByUser_Id(Long userId);
    List<Doctor> findBySpecializationContainingIgnoreCase(String specialization);
}
