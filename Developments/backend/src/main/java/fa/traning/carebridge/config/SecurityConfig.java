package fa.traning.carebridge.config;

import fa.traning.carebridge.security.JwtAuthenticationFilter;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableWebSecurity(debug = true)
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    @Bean
    public BCryptPasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        System.out.println("====== REGISTERING CUSTOM SECURITY FILTER CHAIN WITH JWT FILTER ======");
        http
            .cors(org.springframework.security.config.Customizer.withDefaults())
            .csrf(AbstractHttpConfigurer::disable)
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/api/auth/**", "/api/auth").permitAll()
                .requestMatchers("/api/users/register").permitAll()
                .requestMatchers("/api/screening/**", "/api/screening").permitAll()
                .requestMatchers("/api/clinics/**", "/api/clinics").permitAll()
                .requestMatchers("/api/doctors/**", "/api/doctors").permitAll()
                .requestMatchers("/api/appointments/**", "/api/appointments").permitAll()
                .requestMatchers("/api/patient-metrics/**", "/api/patient-metrics").permitAll()
                .requestMatchers("/api/patients/**", "/api/patients").permitAll()
                .requestMatchers("/error").permitAll()
                .anyRequest().authenticated()
            )
            .httpBasic(AbstractHttpConfigurer::disable)
            .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);
            
        return http.build();
    }
}
