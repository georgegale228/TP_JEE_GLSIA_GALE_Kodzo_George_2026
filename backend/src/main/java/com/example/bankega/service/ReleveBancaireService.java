package com.example.bankega.service;

import com.example.bankega.dto.ReleveBanqueDTO;
import com.example.bankega.dto.TransactionResponseDTO;
import com.example.bankega.entity.Client;
import com.example.bankega.entity.Compte;
import com.example.bankega.entity.Transaction;
import com.example.bankega.repository.TransactionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;

@Service
public class ReleveBancaireService {

    @Autowired
    private TransactionRepository transactionRepository;

    public ReleveBanqueDTO genererReleve(String numeroCompte, LocalDate dateDebut, LocalDate dateFin, Client client) {
        // Trouver le compte
        Compte compte = null;
        if (client.getComptes() != null) {
            for (Compte c : client.getComptes()) {
                if (c.getNum() != null && c.getNum().equals(numeroCompte) && c.isActif()) {
                    compte = c;
                    break;
                }
            }
        }

        if (compte == null) {
            throw new RuntimeException("Compte non trouvé");
        }

        // Récupérer les transactions dans la période
        List<Transaction> transactions = transactionRepository
                .findByCompteIdAndDateBetween(compte.getId(),
                        dateDebut.atStartOfDay(), dateFin.atTime(23, 59, 59));

        // Calculer les totaux
        double totalCredits = 0;
        double totalDebits = 0;

        for (Transaction t : transactions) {
            String type = t.getType().toString();
            if (type.contains("CREDIT") || type.contains("DEPOT")) {
                totalCredits += t.getMontant();
            } else if (type.contains("DEBIT") || type.contains("RETRAIT")) {
                totalDebits += t.getMontant();
            }
        }

        // Créer le DTO
        ReleveBanqueDTO releve = new ReleveBanqueDTO();
        releve.setNumeroCompte(compte.getNum());
        releve.setNomClient(client.getPrenom() + " " + client.getNom());
        releve.setCodeClient(client.getCode());
        releve.setTypeCompte(compte.getType().toString());
        releve.setDateDebut(dateDebut);
        releve.setDateFin(dateFin);
        releve.setDateGeneration(LocalDateTime.now());
        releve.setSoldeActuel(compte.getSolde());
        releve.setTotalCredits(totalCredits);
        releve.setTotalDebits(totalDebits);

        List<TransactionResponseDTO> transactionDTOs = new ArrayList<>();
        for (Transaction t : transactions) {
            TransactionResponseDTO dto = new TransactionResponseDTO();
            dto.setId(t.getId());
            dto.setMontant(t.getMontant());
            dto.setDate(t.getDate());
            dto.setType(t.getType().toString());
            dto.setCompteNum(compte.getNum());
            transactionDTOs.add(dto);
        }
        releve.setTransactions(transactionDTOs);

        return releve;
    }

    public String genererReleveTexte(ReleveBanqueDTO releve) {
        StringBuilder sb = new StringBuilder();
        DateTimeFormatter dateFmt = DateTimeFormatter.ofPattern("dd/MM/yyyy");
        DateTimeFormatter dtmFmt = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm");

        // Constantes pour les caractères de boîte
        final String H_LINE = "─";
        final String V_LINE = "│";
        final String TOP_LEFT = "┌";
        final String TOP_RIGHT = "┐";
        final String BOTTOM_LEFT = "└";
        final String BOTTOM_RIGHT = "┘";
        final String T_LEFT = "├";
        final String T_RIGHT = "┤";
        final String T_TOP = "┬";
        final String T_BOTTOM = "┴";
        final String CROSS = "┼";

        // LOGO ASCII DE LA BANQUE
        sb.append("╔══════════════════════════════════════════════════════════════════════════════════════════════╗\n");
        sb.append("║                                                                                              ║\n");
        sb.append("║                    ███████╗ ██████╗  █████╗     ██████╗  █████╗ ███╗   ██╗██╗  ██╗           ║\n");
        sb.append("║                    ██╔════╝██╔════╝ ██╔══██╗    ██╔══██╗██╔══██╗████╗  ██║██║ ██╔╝           ║\n");
        sb.append("║                    █████╗  ██║  ███╗███████║    ██████╔╝███████║██╔██╗ ██║█████╔╝            ║\n");
        sb.append("║                    ██╔══╝  ██║   ██║██╔══██║    ██╔══██╗██╔══██║██║╚██╗██║██╔═██╗            ║\n");
        sb.append("║                    ███████╗╚██████╔╝██║  ██║    ██████╔╝██║  ██║██║ ╚████║██║  ██╗           ║\n");
        sb.append("║                    ╚══════╝ ╚═════╝ ╚═╝  ╚═╝    ╚═════╝ ╚═╝  ╚═╝╚═╝  ╚═══╝╚═╝  ╚═╝           ║\n");
        sb.append("║                                                                                              ║\n");
        sb.append("║                              SERVICES BANCAIRES - RELEVÉ DE COMPTE                            ║\n");
        sb.append("║                                                                                              ║\n");
        sb.append("╚══════════════════════════════════════════════════════════════════════════════════════════════╝\n\n");

        // EN-TÊTE PROFESSIONNEL
        sb.append(TOP_LEFT).append(H_LINE.repeat(86)).append(TOP_RIGHT).append("\n");
        sb.append(V_LINE).append(String.format(" %-60s %25s ", "Siège Social: Lomé, Togo", "RELEVÉ DE COMPTE")).append(V_LINE).append("\n");
        sb.append(V_LINE).append(String.format(" %-60s %25s ", "", "Date: " + releve.getDateGeneration().format(dtmFmt))).append(V_LINE).append("\n");
        sb.append(BOTTOM_LEFT).append(H_LINE.repeat(86)).append(BOTTOM_RIGHT).append("\n\n");

        // BLOC TITULAIRE & COMPTE
        sb.append(TOP_LEFT).append(H_LINE.repeat(86)).append(TOP_RIGHT).append("\n");
        sb.append(V_LINE).append(String.format(" TITULAIRE : %-40s │ COMPTE : %s ", releve.getNomClient().toUpperCase(), releve.getNumeroCompte())).append(V_LINE).append("\n");
        sb.append(V_LINE).append(String.format(" CODE CLI  : %-40s │ TYPE   : %s ", releve.getCodeClient(), releve.getTypeCompte())).append(V_LINE).append("\n");
        sb.append(V_LINE).append(String.format(" PÉRIODE   : Du %s au %s ", releve.getDateDebut().format(dateFmt), releve.getDateFin().format(dateFmt))).append(" ".repeat(44)).append(V_LINE).append("\n");
        sb.append(BOTTOM_LEFT).append(H_LINE.repeat(86)).append(BOTTOM_RIGHT).append("\n\n");

        // RÉSUMÉ FINANCIER
        sb.append(TOP_LEFT).append(H_LINE.repeat(86)).append(TOP_RIGHT).append("\n");
        sb.append(V_LINE).append(" ".repeat(35)).append("RÉSUMÉ DE LA PÉRIODE").append(" ".repeat(35)).append(V_LINE).append("\n");
        sb.append(T_LEFT).append(H_LINE.repeat(86)).append(T_RIGHT).append("\n");
        sb.append(V_LINE).append(String.format(" ANCIEN SOLDE            : %15.2f FCFA ", (releve.getSoldeActuel() - releve.getTotalCredits() + releve.getTotalDebits()))).append(" ".repeat(35)).append(V_LINE).append("\n");
        sb.append(V_LINE).append(String.format(" TOTAL DES MOUVEMENTS (+) : %15.2f FCFA ", releve.getTotalCredits())).append(" ".repeat(35)).append(V_LINE).append("\n");
        sb.append(V_LINE).append(String.format(" TOTAL DES MOUVEMENTS (-) : %15.2f FCFA ", -releve.getTotalDebits())).append(" ".repeat(35)).append(V_LINE).append("\n");
        sb.append(V_LINE).append(String.format(" NOUVEAU SOLDE AU %-7s : %15.2f FCFA ", releve.getDateFin().format(dateFmt), releve.getSoldeActuel())).append(" ".repeat(25)).append(V_LINE).append("\n");
        sb.append(BOTTOM_LEFT).append(H_LINE.repeat(86)).append(BOTTOM_RIGHT).append("\n\n");

        // TABLEAU DES TRANSACTIONS
        sb.append(TOP_LEFT).append(H_LINE.repeat(86)).append(TOP_RIGHT).append("\n");
        sb.append(V_LINE).append(" ".repeat(33)).append("DÉTAIL DES OPÉRATIONS").append(" ".repeat(33)).append(V_LINE).append("\n");
        sb.append(T_LEFT).append(H_LINE.repeat(10)).append(T_TOP).append(H_LINE.repeat(30)).append(T_TOP).append(H_LINE.repeat(12)).append(T_TOP).append(H_LINE.repeat(12)).append(T_TOP).append(H_LINE.repeat(13)).append(T_RIGHT).append("\n");
        sb.append(V_LINE).append(String.format(" %-10s ", "DATE")).append(V_LINE).append(String.format(" %-30s ", "LIBELLÉ / OPÉRATION")).append(V_LINE).append(String.format(" %12s ", "DÉBIT (-)")).append(V_LINE).append(String.format(" %12s ", "CRÉDIT (+)")).append(V_LINE).append(String.format(" %13s ", "SOLDE")).append(V_LINE).append("\n");
        sb.append(T_LEFT).append(H_LINE.repeat(10)).append(CROSS).append(H_LINE.repeat(30)).append(CROSS).append(H_LINE.repeat(12)).append(CROSS).append(H_LINE.repeat(12)).append(CROSS).append(H_LINE.repeat(13)).append(T_RIGHT).append("\n");

        double soldeCourant = (releve.getSoldeActuel() - releve.getTotalCredits() + releve.getTotalDebits());

        for (TransactionResponseDTO tx : releve.getTransactions()) {
            String debit = "";
            String credit = "";

            // Logique de séparation Débit / Crédit selon le type
            if (tx.getType().toString().contains("RETRAIT") || tx.getType().toString().contains("DEBIT")) {
                debit = String.format("%.2f", tx.getMontant());
                soldeCourant -= tx.getMontant();
            } else {
                credit = String.format("%.2f", tx.getMontant());
                soldeCourant += tx.getMontant();
            }

            sb.append(V_LINE).append(String.format(" %-10s ", tx.getDate().format(dateFmt))).append(V_LINE).append(String.format(" %-30.30s ", tx.getType().toString().replace("_", " "))).append(V_LINE).append(String.format(" %12s ", debit)).append(V_LINE).append(String.format(" %12s ", credit)).append(V_LINE).append(String.format(" %13.2f ", soldeCourant)).append(V_LINE).append("\n");
        }

        sb.append(T_LEFT).append(H_LINE.repeat(10)).append(T_BOTTOM).append(H_LINE.repeat(30)).append(T_BOTTOM).append(H_LINE.repeat(12)).append(T_BOTTOM).append(H_LINE.repeat(12)).append(T_BOTTOM).append(H_LINE.repeat(13)).append(T_RIGHT).append("\n");
        sb.append(V_LINE).append(" ".repeat(65)).append(String.format("SOLDE FINAL : %15.2f FCFA ", releve.getSoldeActuel())).append(V_LINE).append("\n");
        sb.append(BOTTOM_LEFT).append(H_LINE.repeat(86)).append(BOTTOM_RIGHT).append("\n");

        // PIED DE PAGE
        sb.append("\n").append(TOP_LEFT).append(H_LINE.repeat(86)).append(TOP_RIGHT).append("\n");
        sb.append(V_LINE).append(" Notes: Ce relevé est une copie numérique. En cas de contestation, ").append(" ".repeat(10)).append(V_LINE).append("\n");
        sb.append(V_LINE).append(" veuillez contacter votre conseiller sous 30 jours. ").append(" ".repeat(30)).append(V_LINE).append("\n");
        sb.append(V_LINE).append(" Contact: +228 93 03 63 51 │ contact@egabank.com │ www.egabank.com ").append(" ".repeat(10)).append(V_LINE).append("\n");
        sb.append(BOTTOM_LEFT).append(H_LINE.repeat(86)).append(BOTTOM_RIGHT).append("\n");

        return sb.toString();
    }
}