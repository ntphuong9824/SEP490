package fa.traning.carebridge.service;

import fa.traning.carebridge.entity.Role;
import fa.traning.carebridge.entity.User;
import fa.traning.carebridge.security.JwtTokenProvider;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AuthService {
    private final UserService userService;
    private final JwtTokenProvider jwtTokenProvider;
    private final BCryptPasswordEncoder passwordEncoder;

    public String login(String username, String password) {
        User user = userService.findByUsername(username);
        
        // Support both encoded and plain-text (for legacy or seeded data)
        boolean matches = false;
        if (user.getPassword().startsWith("$2a$") || user.getPassword().startsWith("$2b$")) {
            matches = passwordEncoder.matches(password, user.getPassword());
        } else {
            // Fallback for simple seeded plain text passwords in database
            matches = user.getPassword().equals(password);
        }

        if (matches) {
            List<String> roles = user.getRoles().stream()
                    .map(Role::getRoleName)
                    .collect(Collectors.toList());
            return jwtTokenProvider.generateToken(user.getUsername(), roles);
        }
        throw new RuntimeException("Invalid username or password");
    }

    public boolean hasRole(String username, String roleName) {
        User user = userService.findByUsername(username);
        return user.getRoles().stream()
                .anyMatch(role -> role.getRoleName().equalsIgnoreCase(roleName));
    }
}
