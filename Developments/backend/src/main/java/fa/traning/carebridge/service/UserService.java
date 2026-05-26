package fa.traning.carebridge.service;

import fa.traning.carebridge.entity.Role;
import fa.traning.carebridge.entity.User;
import fa.traning.carebridge.entity.Patient;
import fa.traning.carebridge.repository.RoleRepository;
import fa.traning.carebridge.repository.UserRepository;
import fa.traning.carebridge.repository.PatientRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class UserService {
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PatientRepository patientRepository;
    private final BCryptPasswordEncoder passwordEncoder;

    @Transactional
    public User registerUser(String username, String password, String email, String phoneNumber, String roleName, String fullName) {
        User user = new User();
        user.setUsername(username);
        user.setPassword(passwordEncoder.encode(password));
        user.setEmail(email);
        user.setPhoneNumber(phoneNumber);
        user.setFullName(fullName != null && !fullName.trim().isEmpty() ? fullName : username);

        Set<Role> roles = new HashSet<>();
        roleRepository.findByRoleName(roleName).ifPresent(roles::add);
        user.setRoles(roles);

        User savedUser = userRepository.save(user);

        if ("PATIENT".equalsIgnoreCase(roleName)) {
            Patient patient = new Patient();
            patient.setUser(savedUser);
            patientRepository.save(patient);
        }

        return savedUser;
    }

    public User findByUsername(String username) {
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    @Transactional
    public User updateProfile(Long userId, String email, String phoneNumber) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        user.setEmail(email);
        user.setPhoneNumber(phoneNumber);
        return userRepository.save(user);
    }
}
