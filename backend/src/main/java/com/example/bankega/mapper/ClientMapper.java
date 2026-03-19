package com.example.bankega.mapper;

import com.example.bankega.dto.ClientDTO;
import com.example.bankega.entity.Client;

public class ClientMapper {

    public static ClientDTO toDto(Client client) {
        if (client == null) {
            return null;
        }

        ClientDTO dto = new ClientDTO();
        dto.setId(client.getId());
        dto.setCode(client.getCode());
        dto.setNom(client.getNom());
        dto.setPrenom(client.getPrenom());
        dto.setAdresse(client.getAdresse());
        dto.setSexe(client.getSexe());
        dto.setTel(client.getTel());
        dto.setCourriel(client.getCourriel());
        dto.setNationalite(client.getNationalite());
        dto.setDateNais(client.getDateNais());
        dto.setActif(client.isActif());

        return dto;
    }

    public static Client toEntity(ClientDTO dto) {
        if (dto == null) {
            return null;
        }

        Client client = new Client();
        client.setId(dto.getId());
        client.setCode(dto.getCode());
        client.setNom(dto.getNom());
        client.setPrenom(dto.getPrenom());
        client.setAdresse(dto.getAdresse());
        client.setSexe(dto.getSexe());
        client.setTel(dto.getTel());
        client.setCourriel(dto.getCourriel());
        client.setNationalite(dto.getNationalite());
        client.setDateNais(dto.getDateNais());
        client.setActif(dto.getActif() != null ? dto.getActif() : true);

        return client;
    }
}
