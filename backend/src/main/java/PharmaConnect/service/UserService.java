package PharmaConnect.service;

import PharmaConnect.entity.User;
import PharmaConnect.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public User registerUser(User user) {

        if (user.getName() == null || user.getName().isBlank()
                || user.getEmail() == null || user.getEmail().isBlank()
                || !user.getEmail().contains("@")
                || user.getPassword() == null
                || user.getPassword().length() < 8
                || user.getPassword().getBytes(StandardCharsets.UTF_8).length > 72) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Valid name, email and password are required"
            );
        }

        String email = user.getEmail().trim();

        if (userRepository.existsByEmail(email)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Email already registered"
            );
        }

        User newUser = new User(
                user.getName().trim(),
                email,
                passwordEncoder.encode(user.getPassword()),
                "CUSTOMER"
        );

        return userRepository.save(newUser);
    }
} 