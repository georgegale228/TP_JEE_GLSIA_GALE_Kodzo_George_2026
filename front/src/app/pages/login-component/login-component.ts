import {Component, inject, OnDestroy} from '@angular/core';
import {FormBuilder, ReactiveFormsModule, Validators} from '@angular/forms';
import {MatButtonModule} from '@angular/material/button';
import {Subscription} from 'rxjs';
import {Credentials, LoginService} from '../../services/login/login-service';
import {MatError} from '@angular/material/input';
import {Router} from '@angular/router';



export  interface LoginResponse{
  accessToken: string;
  refreshToken: string;
}



@Component({
  selector: 'app-login-component',
  imports: [
    ReactiveFormsModule,
    MatButtonModule,

  ],
  templateUrl: './login-component.html',
  styleUrls: ['./login-component.css'],
  standalone: true
})
export class LoginComponent implements OnDestroy{


  private router = inject(Router);

  private fb = inject(FormBuilder);

  loginFormGroup = this.fb.group({
    username: ['', [Validators.required]],
    password: ['', [Validators.required]],
  });

  private loginService = inject(LoginService);

  loginSubscription: Subscription = new Subscription();
  clientSubscription: Subscription = new Subscription();

  invalidCredentials = false;

  protected login() {

    this.loginSubscription = this.loginService.login(
      this.loginFormGroup.value as Credentials
    ).subscribe({
        next: (result: LoginResponse | null) => {
          // console.log("login ok",result);
          if (result) {
            localStorage.setItem('accessToken', result['accessToken']);
            localStorage.setItem('refreshToken', result.refreshToken);

            this.clientSubscription = this.loginService.getClients().subscribe({
              next: (client) =>{
                console.log("Client loaded:", client);
                if(client){
                  this.loginService.getUsers().subscribe({
                    next: (user) => {
                      console.log("User loaded:", user);
                      this.loginService.getComptes().subscribe({
                        next:(res)=>{
                          console.log("Comptes loaded:", res);
                          this.router.navigate(['comptes']);
                        },
                        error: (err) => {
                          console.error("Error loading comptes:", err);
                          // Navigate anyway if comptes fail
                          this.router.navigate(['comptes']);
                        }
                      });
                    },
                    error: (err) => {
                      console.error("Error loading user:", err);
                      // Navigate anyway if user fails
                      this.router.navigate(['comptes']);
                    }
                  });
                } else {
                  console.error("Client is null");
                  this.invalidCredentials = true;
                }
              },
              error: (err) => {
                console.error("Error loading client:", err);
                this.invalidCredentials = true;
              }
            })
          }
          },
        error: error => {
          console.log(error);
          this.invalidCredentials = true;
        },
      }
    )

  }

  ngOnDestroy(): void {
    this.loginSubscription.unsubscribe();
    this.clientSubscription.unsubscribe();
  }
}
