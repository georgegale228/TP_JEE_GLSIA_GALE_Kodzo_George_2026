import {inject, Injectable, OnInit} from '@angular/core';
import {FormBuilder, Validators} from '@angular/forms';
import {Observable, tap} from 'rxjs';
import {ClientModel} from '../../models/Client.model';
import {InscriptionRequest, LoginService} from '../login/login-service';
import {HttpClient, HttpParams} from '@angular/common/http';
import {CompteResponseDTO} from '../../dto/CompteResponseDTO';

@Injectable({
  providedIn: 'root',
})
export class CompteService{
  getCompteByNum(numCompte: string) {
    throw new Error('Method not implemented.');
  }


  loginService = inject(LoginService);

  http = inject(HttpClient);

  private BASE_URL = 'http://localhost:8080/api';

  createCompte(accountType: {accountForm: string|null}) {
  // @ts-ignore
    const params = new HttpParams().set('type', accountType['accountForm']);
    return this.http.post<any>(this.BASE_URL+"/auth/comptes", null, {params}).pipe(
      tap(res=>{
        // console.log(res);
      })
    )
  }

  // private BASE_URL = 'http://localhost:8080/api';
  getMesComptes() {
    // const client = this.loginService.client();
    // console.log(client);
    return this.http.get<any>(
      this.BASE_URL+'/auth/comptes'
    ).pipe(
      tap((res)=>{
        // console.log(res);
      }),
    );
  }

  depot(compteNum: string, montant: number) {
    return this.http.post(
      this.BASE_URL + '/auth/transactions/depot',
      {
        compteNum,
        montant
      }
    );
  }

}
