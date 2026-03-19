package com.example.bankega.controller;

import com.example.bankega.dto.DepotRequest;
import com.example.bankega.dto.ReleveBanqueDTO;
import com.example.bankega.dto.TransactionResponseDTO;
import com.example.bankega.dto.VirementRequest;
import com.example.bankega.entity.Client;
import com.example.bankega.entity.Compte;
import com.example.bankega.mapper.TransactionMapper;
import com.example.bankega.repository.CompteRepository;
import com.example.bankega.repository.TransactionRepository;
import com.example.bankega.repository.UserRepository;
import com.example.bankega.service.ReleveBancaireService;
import com.example.bankega.service.TransactionService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/auth/transactions")
public class TransactionController {

        @Autowired
        TransactionRepository transactionRepository;

        @Autowired
        CompteRepository compteRepository;

        @Autowired
        private UserRepository userRepository;

        private final TransactionService transactionService;
        private final ReleveBancaireService releveBancaireService;

        public TransactionController(TransactionService transactionService,
                        ReleveBancaireService releveBancaireService) {
                this.transactionService = transactionService;
                this.releveBancaireService = releveBancaireService;
        }

        private Client getClient(Authentication authentication) {
                return userRepository.findByUsername(authentication.getName())
                                .orElseThrow()
                                .getClient();
        }

        /**
         * Effectuer un versement (dépôt) sur un compte
         */
        @PostMapping("/versement")
        public ResponseEntity<TransactionResponseDTO> versement(
                        Authentication authentication,
                        @Valid @RequestBody DepotRequest depotRequest) {
                String compteNum = depotRequest.getNumCompte();
                double montant = depotRequest.getMontant();
                TransactionResponseDTO result = TransactionMapper.toDTO(
                                transactionService.depot(compteNum, montant, getClient(authentication)));
                return ResponseEntity.status(HttpStatus.CREATED).body(result);
        }

        /**
         * Effectuer un retrait sur un compte
         */
        @PostMapping("/retrait")
        public ResponseEntity<TransactionResponseDTO> retrait(
                        Authentication authentication,
                        @Valid @RequestBody DepotRequest depotRequest) {
                String compteNum = depotRequest.getNumCompte();
                double montant = depotRequest.getMontant();
                TransactionResponseDTO result = TransactionMapper.toDTO(
                                transactionService.retrait(compteNum, montant, getClient(authentication)));
                return ResponseEntity.status(HttpStatus.CREATED).body(result);
        }

        /**
         * Effectuer un virement entre deux comptes
         */
        @PostMapping("/virement")
        public ResponseEntity<Map<String, String>> virement(
                        Authentication authentication,
                        @Valid @RequestBody VirementRequest virementRequest) {
                String compteNumSource = virementRequest.getNumCompteSource();
                String compteNumDest = virementRequest.getNumCompteDest();
                double montant = virementRequest.getMontant();

                transactionService.virement(compteNumSource, compteNumDest, montant, getClient(authentication));

                return ResponseEntity.ok(Map.of(
                                "message", "Virement effectué avec succès",
                                "montant", String.valueOf(montant),
                                "source", compteNumSource,
                                "destination", compteNumDest));
        }

        /**
         * Obtenir l'historique des transactions d'un compte avec pagination
         */
        @GetMapping("/histo")
        public ResponseEntity<Page<TransactionResponseDTO>> historique(
                        Authentication authentication,
                        @RequestParam String compteNum,
                        @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate start,
                        @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate end,
                        Pageable pageable) {
                Client client = getClient(authentication);
                Page<TransactionResponseDTO> result = transactionService.historique(
                                compteNum,
                                start.atStartOfDay(),
                                end.atTime(23, 59, 59),
                                pageable,
                                client);
                return ResponseEntity.ok(result);
        }

        /**
         * Obtenir toutes les transactions du client connecté
         */
        @GetMapping
        public ResponseEntity<List<TransactionResponseDTO>> getMesTransactions(Authentication authentication) {
                Client client = getClient(authentication);
                List<TransactionResponseDTO> transactions = transactionService
                                .getTransactionsClient(client)
                                .stream()
                                .map(TransactionMapper::toDTO)
                                .toList();
                return ResponseEntity.ok(transactions);
        }

        /**
         * Obtenir toutes les transactions (pour admin)
         */
        @GetMapping("/all")
        public ResponseEntity<List<TransactionResponseDTO>> getAllTransactions() {
                List<TransactionResponseDTO> transactions = transactionRepository.findAll()
                                .stream()
                                .map(TransactionMapper::toDTO)
                                .toList();
                return ResponseEntity.ok(transactions);
        }

        /**
         * Obtenir les transactions d'un compte spécifique
         */
        @GetMapping("/compte/{compteNum}")
        public ResponseEntity<List<TransactionResponseDTO>> getTransactionsCompte(
                        Authentication authentication,
                        @PathVariable String compteNum) {
                Client client = getClient(authentication);
                Compte compte = transactionService.getCompteSecurise(compteNum, client);

                List<TransactionResponseDTO> transactions = transactionRepository
                                .findByCompteIdOrderByDateDesc(compte.getId())
                                .stream()
                                .map(TransactionMapper::toDTO)
                                .toList();

                return ResponseEntity.ok(transactions);
        }

        /**
         * Générer un relevé bancaire pour un compte
         */
        @GetMapping("/releve")
        public ResponseEntity<ReleveBanqueDTO> genererReleve(
                        Authentication authentication,
                        @RequestParam String compteNum,
                        @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dateDebut,
                        @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dateFin) {
                Client client = getClient(authentication);
                ReleveBanqueDTO releve = releveBancaireService.genererReleve(compteNum, dateDebut, dateFin, client);
                return ResponseEntity.ok(releve);
        }

        /**
         * Télécharger le relevé bancaire en format texte
         */
        @GetMapping("/releve/download")
        public ResponseEntity<String> telechargerReleve(
                        Authentication authentication,
                        @RequestParam String compteNum,
                        @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dateDebut,
                        @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dateFin) {
                Client client = getClient(authentication);
                ReleveBanqueDTO releve = releveBancaireService.genererReleve(compteNum, dateDebut, dateFin, client);
                String releveTexte = releveBancaireService.genererReleveTexte(releve);

                HttpHeaders headers = new HttpHeaders();
                headers.setContentType(MediaType.TEXT_PLAIN);
                headers.setContentDispositionFormData("attachment",
                                "releve_" + compteNum + "_" + dateDebut + "_" + dateFin + ".txt");

                return new ResponseEntity<>(releveTexte, headers, HttpStatus.OK);
        }
}
