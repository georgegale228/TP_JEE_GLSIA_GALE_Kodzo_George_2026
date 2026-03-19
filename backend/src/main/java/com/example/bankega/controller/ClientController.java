package com.example.bankega.controller;

import com.example.bankega.dto.ClientDTO;
import com.example.bankega.dto.ClientUpdateRequest;
import com.example.bankega.dto.UserDTO;
import com.example.bankega.entity.Client;
import com.example.bankega.dto.InscriptionRequest;
import com.example.bankega.entity.User;
import com.example.bankega.exception.ResourceNotFoundException;
import com.example.bankega.mapper.ClientMapper;
import com.example.bankega.mapper.UserMapper;
import com.example.bankega.repository.ClientRepository;
import com.example.bankega.repository.UserRepository;
import com.example.bankega.service.ClientService;
import com.example.bankega.service.InscriptionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Stream;

@RestController
@RequestMapping("/api/auth/clients")
public class ClientController {

    @Autowired
    ClientRepository clientRepository;

    @Autowired
    UserRepository userRepository;

    private final InscriptionService inscriptionService;
    private final ClientService clientService;

    public ClientController(InscriptionService inscriptionService, ClientService clientService) {
        this.inscriptionService = inscriptionService;
        this.clientService = clientService;
    }

    @GetMapping
    public ResponseEntity<List<ClientDTO>> getAllClients() {
        List<ClientDTO> clients = clientRepository.findAll()
                .stream().map(ClientMapper::toDto)
                .toList();
        return new ResponseEntity<>(clients, HttpStatus.OK);
    }

    @PostMapping
    public ResponseEntity<Client> createClient(@RequestBody InscriptionRequest inscriptionRequest) {
        Client createdClient = inscriptionService.inscrireClient(inscriptionRequest);
        return new ResponseEntity<>(createdClient, HttpStatus.CREATED);
    }

    @PostMapping("/admin")
    public ResponseEntity<Client> createClientByAdmin(@RequestBody InscriptionRequest inscriptionRequest) {
        // Pour l'admin, si pas de mot de passe fourni, générer un mot de passe par
        // défaut
        if (inscriptionRequest.getPassword() == null || inscriptionRequest.getPassword().isEmpty()) {
            inscriptionRequest.setPassword("TempPass123!"); // Mot de passe temporaire
        }
        Client createdClient = inscriptionService.inscrireClient(inscriptionRequest);
        return new ResponseEntity<>(createdClient, HttpStatus.CREATED);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Client> getClientById(@PathVariable long id) {
        Client client = clientRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Client non trouvé"));
        return new ResponseEntity<>(client, HttpStatus.OK);
    }

    @GetMapping("/me")
    public ClientDTO getCurrentClient(Authentication authentication) {
        String username = authentication.getName();

        User user = userRepository.findByUsername(username)
                .orElseThrow();
        return ClientMapper.toDto(user.getClient());
    }

    @GetMapping("/user")
    public UserDTO getCurrentUser(Authentication authentication) {
        String username = authentication.getName();

        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("utilisateur non trouvé"));
        return UserMapper.toDTO(user);
    }

    @PutMapping("/me")
    public ClientDTO updateClient(
            Authentication authentication,
            @RequestBody ClientUpdateRequest request) {
        Client client = getClient(authentication);
        return ClientMapper.toDto(clientService.updateClient(client, request, authentication));
    }

    private Client getClient(Authentication authentication) {
        Client client = userRepository.findByUsername(authentication.getName())
                .orElseThrow()
                .getClient();
        return client;
    }

    @PutMapping("/{id}")
    public ResponseEntity<ClientDTO> updateClientByAdmin(@PathVariable Long id,
            @RequestBody ClientUpdateRequest request, Authentication authentication) {
        // Vérifier que c'est un admin (optionnel, selon la logique de sécurité)
        Client client = clientRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Client non trouvé"));
        Client updatedClient = clientService.updateClient(client, request, authentication);
        return ResponseEntity.ok(ClientMapper.toDto(updatedClient));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> supprimerClient(@PathVariable Long id) {
        clientService.supprimerClient(id);
        return ResponseEntity.ok("Client désactivé avec succès");
    }

}
