package com.example.bankega.dto;

import java.time.LocalDate;

import lombok.Data;

@Data
public class ClientDTO {
    private Long id;
    private String code;
    private String nom;
    private String prenom;
    private LocalDate dateNais;
    private String sexe;
    private String adresse;
    private String tel;
    private String courriel;
    private String nationalite;
    private Boolean actif;
}
