import { inject, Injectable } from '@angular/core';
import { LoginService } from '../login/login-service';
import { HttpClient, HttpParams } from '@angular/common/http';
import { CompteService } from '../compte-service/compte-service';
import { Observable, tap } from 'rxjs';
import { TransactionResponseDTO } from '../../dto/TransactionResponseDTO';

export interface TransactionRequest {
  numCompte: string;
  montant: number;
}

export interface VirementRequest {
  montant: number;
  numCompteDest: string;
  numCompteSource: string;
}

export interface ReleveBancaireDTO {
  numeroCompte: string;
  typeCompte: string;
  nomClient: string;
  codeClient: string;
  dateDebut: string;
  dateFin: string;
  dateGeneration: string;
  soldeActuel: number;
  totalCredits: number;
  totalDebits: number;
  nombreTransactions: number;
  transactions: TransactionResponseDTO[];
}

@Injectable({
  providedIn: 'root',
})
export class TransactionService {

  loginService = inject(LoginService);
  compteService = inject(CompteService);
  http = inject(HttpClient);

  private BASE_URL = 'http://localhost:8080/api';

  /**
   * Effectuer un dépôt (versement)
   */
  depot(transactionRequest: TransactionRequest): Observable<TransactionResponseDTO> {
    return this.http.post<TransactionResponseDTO>(
      this.BASE_URL + '/auth/transactions/versement',
      transactionRequest
    ).pipe(
      tap((res) => {
        console.log('Dépôt effectué:', res);
      })
    );
  }

  /**
   * Effectuer un retrait
   */
  retrait(transactionRequest: TransactionRequest): Observable<TransactionResponseDTO> {
    return this.http.post<TransactionResponseDTO>(
      this.BASE_URL + '/auth/transactions/retrait',
      transactionRequest
    ).pipe(
      tap((res) => {
        console.log('Retrait effectué:', res);
      })
    );
  }

  /**
   * Effectuer un virement
   */
  virement(virementRequest: VirementRequest): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(
      this.BASE_URL + '/auth/transactions/virement',
      virementRequest
    ).pipe(
      tap((res) => {
        console.log('Virement effectué:', res);
      })
    );
  }

  /**
   * Obtenir toutes les transactions du client connecté
   */
  getMesTransactions(): Observable<TransactionResponseDTO[]> {
    return this.http.get<TransactionResponseDTO[]>(
      this.BASE_URL + '/auth/transactions'
    ).pipe(
      tap((res) => {
        console.log('Transactions récupérées:', res.length);
      })
    );
  }

  /**
   * Obtenir les transactions d'un compte spécifique
   */
  getTransactionsCompte(compteNum: string): Observable<TransactionResponseDTO[]> {
    return this.http.get<TransactionResponseDTO[]>(
      this.BASE_URL + '/auth/transactions/compte/' + compteNum
    ).pipe(
      tap((res) => {
        console.log('Transactions du compte:', res.length);
      })
    );
  }

  /**
   * Obtenir l'historique des transactions avec pagination
   */
  getHistorique(
    compteNum: string,
    dateDebut: string,
    dateFin: string,
    page: number = 0,
    size: number = 20
  ): Observable<any> {
    const params = new HttpParams()
      .set('compteNum', compteNum)
      .set('start', dateDebut)
      .set('end', dateFin)
      .set('page', page.toString())
      .set('size', size.toString());

    return this.http.get<any>(
      this.BASE_URL + '/auth/transactions/histo',
      { params }
    ).pipe(
      tap((res) => {
        console.log('Historique récupéré:', res);
      })
    );
  }

  /**
   * Générer un relevé bancaire
   */
  genererReleve(
    compteNum: string,
    dateDebut: string,
    dateFin: string
  ): Observable<ReleveBancaireDTO> {
    const params = new HttpParams()
      .set('compteNum', compteNum)
      .set('dateDebut', dateDebut)
      .set('dateFin', dateFin);

    return this.http.get<ReleveBancaireDTO>(
      this.BASE_URL + '/auth/transactions/releve',
      { params }
    ).pipe(
      tap((res) => {
        console.log('Relevé généré:', res);
      })
    );
  }

  /**
   * Télécharger le relevé bancaire en format texte
   */
  telechargerReleve(
    compteNum: string,
    dateDebut: string,
    dateFin: string
  ): Observable<string> {
    const params = new HttpParams()
      .set('compteNum', compteNum)
      .set('dateDebut', dateDebut)
      .set('dateFin', dateFin);

    return this.http.get(
      this.BASE_URL + '/auth/transactions/releve/download',
      { params, responseType: 'text' }
    ).pipe(
      tap((res) => {
        console.log('Relevé téléchargé');
      })
    );
  }
}
