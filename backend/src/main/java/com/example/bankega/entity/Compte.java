package com.example.bankega.entity;

import com.example.bankega.enums.TypeCompte;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.Data;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Data
@Getter
@Setter
@Entity
@Table(name = "comptes")
public class Compte {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Le numéro de compte est obligatoire")
    @Column(nullable = false, unique = true)
    private String num;

    @NotNull(message = "Le type de compte est obligatoire")
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TypeCompte type;

    @NotNull(message = "La date de création est obligatoire")
    @PastOrPresent(message = "La date de création ne peut pas être dans le futur")
    @Column(nullable = false)
    private LocalDateTime dateCreation;

    @DecimalMin(value = "0.0", message = "Le solde ne peut pas être négatif lors de la création")
    @Column(nullable = false)
    private double solde = 0.0;

    @Column(nullable = false)
    private boolean actif = true;

    @NotNull(message = "Le client propriétaire est obligatoire")
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "client_id", nullable = false)
    private Client client;

    @OneToMany(mappedBy = "compte", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<Transaction> transactions = new ArrayList<>();

    @PrePersist
    public void prePersist() {
        if (this.dateCreation == null) {
            this.dateCreation = LocalDateTime.now();
        }
        if (this.solde < 0) {
            this.solde = 0.0;
        }
    }
}
