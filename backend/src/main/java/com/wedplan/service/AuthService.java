package com.wedplan.service;

import com.wedplan.dto.AuthResponse;
import com.wedplan.dto.LoginRequest;
import com.wedplan.dto.RegisterRequest;
import com.wedplan.entity.Role;
import com.wedplan.entity.User;
import com.wedplan.repository.RoleRepository;
import com.wedplan.repository.UserRepository;
import com.wedplan.security.JwtUtil;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import java.util.Optional;
import java.util.Random;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final AuthenticationManager authenticationManager;
    private final EmailService emailService;

    public AuthService(UserRepository userRepository, RoleRepository roleRepository,
                       PasswordEncoder passwordEncoder, JwtUtil jwtUtil,
                       AuthenticationManager authenticationManager,
                       EmailService emailService) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
        this.authenticationManager = authenticationManager;
        this.emailService = emailService;
    }

    public AuthResponse register(RegisterRequest request) {
        if (userRepository.findByEmail(request.getEmail()).isPresent()) {
            throw new RuntimeException("Email already exists");
        }

        Role role = roleRepository.findByName(request.getRole())
                .orElseThrow(() -> new RuntimeException("Role not found"));

        User user = new User();
        user.setEmail(request.getEmail());
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        user.setFullName(request.getFullName());
        user.setPhone(request.getPhone());
        user.setRole(role);

        user = userRepository.save(user);

        String token = jwtUtil.generateToken(user.getEmail(), user.getRole().getName());
        return new AuthResponse(token, user.getId(), user.getEmail(), user.getRole().getName(), user.getFullName());
    }

    public AuthResponse login(LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found"));

        String token = jwtUtil.generateToken(user.getEmail(), user.getRole().getName());
        return new AuthResponse(token, user.getId(), user.getEmail(), user.getRole().getName(), user.getFullName());
    }

    public void forgotPassword(String email) {
        Optional<User> userOpt = userRepository.findByEmail(email);
        if (userOpt.isEmpty()) {
            return; // Don't reveal if email exists or not for security
        }
        User user = userOpt.get();

        // Generate a random 8 character alphanumeric password
        String chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
        StringBuilder randomPwd = new StringBuilder();
        Random rnd = new Random();
        while (randomPwd.length() < 8) {
            int index = (int) (rnd.nextFloat() * chars.length());
            randomPwd.append(chars.charAt(index));
        }
        String tempPassword = randomPwd.toString();

        // Save it to the user directly
        user.setPasswordHash(passwordEncoder.encode(tempPassword));
        userRepository.save(user);

        // Send email with plain text temporary password
        String emailText = "Hello " + user.getFullName() + ",\n\n" +
                "You have requested to reset your password. We have generated a temporary password for you to login with:\n\n" +
                "Temporary Password: " + tempPassword + "\n\n" +
                "Please login and change your password from your dashboard as soon as possible.\n\n" +
                "If you did not request this, please login and change your password immediately to secure your account.";
        
        emailService.sendEmail(user.getEmail(), "Your Temporary Password", emailText);
    }

}
