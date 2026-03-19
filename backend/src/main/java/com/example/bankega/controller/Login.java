package com.example.bankega.controller;

import com.example.bankega.component.JwtUtil;
import com.example.bankega.dto.InscriptionRequest;
import com.example.bankega.dto.LoginRequest;
import com.example.bankega.dto.RefreshRequest;
import com.example.bankega.entity.Client;
import com.example.bankega.entity.User;
import com.example.bankega.exception.ResourceNotFoundException;
import com.example.bankega.repository.UserRepository;
import com.example.bankega.service.InscriptionService;
import io.jsonwebtoken.ExpiredJwtException;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("")
public class Login {

    private final JwtUtil jwtUtil;
    private final InscriptionService inscriptionService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    public Login(JwtUtil jwtUtil, InscriptionService inscriptionService) {
        this.jwtUtil = jwtUtil;
        this.inscriptionService = inscriptionService;
    }

    @PostMapping("/api/login")
    public ResponseEntity<Map<String, String>> login(@Valid @RequestBody LoginRequest loginRequest) {
        User user = userRepository.findByUsername(loginRequest.getUsername())
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur non trouvé"));

        if (!passwordEncoder.matches(loginRequest.getPassword(), user.getPassword())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Identifiants invalides"));
        }

        String accessToken = jwtUtil.generateAccessToken(user.getUsername());
        String refreshToken = jwtUtil.generateRefreshToken(user.getUsername());

        return ResponseEntity.ok(Map.of(
                "accessToken", accessToken,
                "refreshToken", refreshToken,
                "message", "Connexion réussie"));
    }

    @PostMapping("/api/refresh")
    public ResponseEntity<?> refresh(@Valid @RequestBody RefreshRequest refreshRequest) {
        try {
            String username = jwtUtil.extractUsername(refreshRequest.getRefreshToken());
            String newAccessToken = jwtUtil.generateAccessToken(username);
            return ResponseEntity.ok(Map.of("accessToken", newAccessToken));
        } catch (ExpiredJwtException e) {
            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Le token de rafraîchissement a expiré"));
        }
    }

    @PostMapping("/api/register")
    public ResponseEntity<?> createClient(@Valid @RequestBody InscriptionRequest inscriptionRequest) {
        Client createdClient = inscriptionService.inscrireClient(inscriptionRequest);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(Map.of(
                        "message", "Inscription réussie",
                        "clientId", createdClient.getId(),
                        "code", createdClient.getCode()));
    }
}
