import {Component, inject, signal} from '@angular/core';
import { RouterOutlet } from '@angular/router';
import {CommonModule} from '@angular/common';
import {LoginService} from './services/login/login-service';
import {AppBarComponent} from './components/app-bar-component/app-bar-component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, CommonModule, AppBarComponent],
  templateUrl: './app.html',
  standalone: true,
  styleUrls: ['./app.css']
})
export class App {
  protected readonly title = signal('egabank');

  loginService = inject(LoginService);
   client = this.loginService.client();

}
