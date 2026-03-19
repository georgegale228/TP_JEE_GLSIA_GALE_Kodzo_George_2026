package com.example.bankega.repository;

import com.example.bankega.entity.Transaction;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface TransactionRepository extends JpaRepository<Transaction, Long> {

    /**
     * Recherche les transactions d'un compte avec pagination
     */
    Page<Transaction> findByCompteIdAndDateBetween(
            Long compteId,
            LocalDateTime start,
            LocalDateTime end,
            Pageable pageable);

    /**
     * Recherche les transactions d'un compte sans pagination
     */
    List<Transaction> findByCompteIdAndDateBetween(
            Long compteId,
            LocalDateTime start,
            LocalDateTime end);

    /**
     * Recherche toutes les transactions d'un compte
     */
    List<Transaction> findByCompteId(Long compteId);

    /**
     * Recherche toutes les transactions d'un client
     */
    List<Transaction> findByCompte_Client_Id(Long clientId);

    /**
     * Recherche les transactions d'un compte triées par date décroissante
     */
    List<Transaction> findByCompteIdOrderByDateDesc(Long compteId);

    /**
     * Compte le nombre de transactions d'un compte
     */
    long countByCompteId(Long compteId);

    /**
     * Recherche les dernières N transactions d'un compte
     */
    @Query("SELECT t FROM Transaction t WHERE t.compte.id = :compteId ORDER BY t.date DESC")
    List<Transaction> findTopNByCompteId(@Param("compteId") Long compteId, Pageable pageable);
}
