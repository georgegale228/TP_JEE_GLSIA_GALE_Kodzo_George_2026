package com.example.bankega.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ReleveBanqueDTO {
    // Informations du compte
    private String numeroCompte;
    private String typeCompte;

    // Informations du client
    private String nomClient;
    private String codeClient;
    private String adresse;
    private String telephone;
    private String email;

    // Période du relevé
    private LocalDate dateDebut;
    private LocalDate dateFin;
    private LocalDateTime dateGeneration;

    // Résumé financier
    private Double soldeActuel;
    private Double totalCredits;
    private Double totalDebits;
    private Integer nombreTransactions;

    // Liste des transactions
    private List<TransactionResponseDTO> transactions;
}
