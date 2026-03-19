package com.example.bankega.dto;

import lombok.Data;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Data
@Getter
@Setter
public class ClientUpdateRequest {
    private String adresse;
    private String tel;


}
