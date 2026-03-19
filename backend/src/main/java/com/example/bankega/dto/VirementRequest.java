package com.example.bankega.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import lombok.Getter;
import lombok.Setter;

@Data
@Getter
@Setter
public class VirementRequest {

    @NotBlank(message = "Le numéro de compte source est obligatoire")
    private String numCompteSource;

    @NotBlank(message = "Le numéro de compte destination est obligatoire")
    private String numCompteDest;

    @NotNull(message = "Le montant est obligatoire")
    @DecimalMin(value = "0.01", message = "Le montant doit être supérieur à 0")
    private Double montant;
}
