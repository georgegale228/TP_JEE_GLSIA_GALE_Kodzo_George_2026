package com.example.bankega.dto;

import com.example.bankega.enums.TypeCompte;
import lombok.Data;
import lombok.Getter;
import lombok.Setter;

@Data
@Getter
@Setter
public class CompteUpdateRequest {
    private TypeCompte type;
}
