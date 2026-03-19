package com.example.bankega.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Data
@Entity
@Table(name = "clients")
public class Client {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Le nom est obligatoire")
    @Size(min = 2, max = 50, message = "Le nom doit contenir entre 2 et 50 caractères")
    @Column(nullable = false)
    private String nom;

    @NotBlank(message = "Le prénom est obligatoire")
    @Size(min = 2, max = 50, message = "Le prénom doit contenir entre 2 et 50 caractères")
    @Column(nullable = false)
    private String prenom;

    @NotNull(message = "La date de naissance est obligatoire")
    @Past(message = "La date de naissance doit être dans le passé")
    @Column(nullable = false)
    private LocalDate dateNais;

    @NotBlank(message = "Le sexe est obligatoire")
    @Pattern(regexp = "^(M|F|MASCULIN|FEMININ)$", message = "Le sexe doit être M, F, MASCULIN ou FEMININ")
    @Column(nullable = false)
    private String sexe;

    @Size(max = 200, message = "L'adresse ne peut pas dépasser 200 caractères")
    private String adresse;

    @NotBlank(message = "Le numéro de téléphone est obligatoire")
    @Pattern(regexp = "^[+]?[0-9]{8,15}$", message = "Le numéro de téléphone doit être valide (8-15 chiffres)")
    @Column(nullable = false)
    private String tel;

    @Email(message = "L'adresse email doit être valide")
    @Column(unique = true)
    private String courriel;

    @Column(nullable = false)
    private boolean actif = true;

    @Size(max = 50, message = "La nationalité ne peut pas dépasser 50 caractères")
    private String nationalite;

    @OneToMany(mappedBy = "client", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<Compte> comptes = new ArrayList<>();

    // Code client généré automatiquement
    @Column(unique = true)
    private String code;

    @PrePersist
    public void generateCode() {
        if (this.code == null) {
            this.code = "CLI-" + System.currentTimeMillis();
        }
    }
}
