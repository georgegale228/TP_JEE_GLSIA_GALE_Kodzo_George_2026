import {inject, Injectable, signal} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {catchError, map, Observable, tap} from 'rxjs';
import {UserModel} from '../../models/User.model';
import {LoginResponse} from '../../pages/login-component/login-component';
import {ClientModel} from '../../models/Client.model';
import {refreshTokenResponse} from '../../interceptors/auth-token-interceptor';
import {ClientDTO} from '../../dto/ClientDTO';
import {Router} from '@angular/router';

export  interface  Credentials {
  username: string;
  password: string;
}


export interface InscriptionRequest {
  nom: string;
  prenom: string;
  dateNais: string;      // ISO yyyy-MM-dd
  sexe: string;
  adresse: string;
  tel: string;
  courriel: string;
  nationalite: string;
  password: string;
}



@Injectable({
  providedIn: 'root',
})
export class LoginService {

  private router = inject(Router);

  private BASE_URL = 'http://localhost:8080/api';

  client = signal<ClientModel|undefined|null>(undefined);
  user = signal<UserModel|undefined|null>(undefined);

  constructor(private http: HttpClient) {}

  login(credentials: Credentials) {
    // localStorage.removeItem("monsters")
    // localStorage.removeItem("token")
    // console.log(credentials);
    return this.http.post<LoginResponse>(this.BASE_URL+"/login", credentials)
      .pipe(
        tap(res => {
          const loginResponse = Object.assign(new ClientModel(), res);
          // console.log(this.client);
          localStorage.setItem('accessToken', res.accessToken);
          localStorage.setItem('refreshToken', res.refreshToken);
        })
      );
  }

  register(inscriptionRequest: InscriptionRequest): Observable<ClientModel> {

    return this.http.post<ClientModel>(this.BASE_URL+"/register", inscriptionRequest);
  }

  refreshToken(): Observable<refreshTokenResponse> {
    const refresh = {"refreshToken": localStorage.getItem("refreshToken")};
    // @ts-ignore
    return this.http.post<refreshTokenResponse>(this.BASE_URL+"/refresh", refresh).pipe(
      tap(res => {
        // localStorage.setItem("refreshToken", res.accessToken);
        // console.log(res)
      } ))

  }

  getClients(){
    return this.http.get<ClientModel>(this.BASE_URL+'/auth/clients/me').pipe(
      tap((client : ClientModel)=>{
        // console.log(client);
        this.client.set(client);
        // console.log("id client : "+this.client()?.id);
      }),

    )
  }

  getUsers(){
    return this.http.get<any>(this.BASE_URL+'/auth/clients/user').pipe(
      tap(user =>{
        // console.log(client);
        this.user.set(user);
        console.log("id client : "+this.client()?.id);
      }),

    )
  }

  logout(){
    localStorage.clear();
    this.client.set(null);
    this.user.set(null);
    this.router.navigate(['/login']);
  }

  getComptes() {
    return  this.http.get(this.BASE_URL+'/auth/comptes/'+this.client()?.id).pipe(
      tap((result: any)=>{
        console.log("comptes : ",result);
      })
    )
  }
}
