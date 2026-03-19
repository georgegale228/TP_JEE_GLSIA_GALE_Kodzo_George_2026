import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { LoginService } from '../../services/login/login-service';
import { ClientModel } from '../../models/Client.model';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-profile-component',
  imports: [ReactiveFormsModule],
  templateUrl: './profile-component.html',
  styleUrl: './profile-component.css'
})
export class ProfileComponent implements OnInit {
  loginService = inject(LoginService);
  fb = inject(FormBuilder);
  router = inject(Router);
  snackBar = inject(MatSnackBar);

  client = signal<ClientModel | null>(null);
  isLoading = signal(false);

  profileForm = this.fb.group({
    nom: ['', Validators.required],
    prenom: ['', Validators.required],
    dateNais: ['', Validators.required],
    sexe: ['', Validators.required],
    adresse: ['', Validators.required],
    tel: ['', Validators.required],
    courriel: ['', [Validators.required, Validators.email]],
    nationalite: ['', Validators.required]
  });

  ngOnInit() {
    this.loadProfile();
  }

  loadProfile() {
    this.loginService.getClients().subscribe({
      next: (client) => {
        this.client.set(client);
        this.profileForm.patchValue({
          nom: client.nom,
          prenom: client.prenom,
          dateNais: client.dateNais ? new Date(client.dateNais).toISOString().split('T')[0] : '', // Format date for input
          sexe: client.sexe,
          adresse: client.adresse,
          tel: client.tel,
          courriel: client.courriel,
          nationalite: client.nationalite
        });
      },
      error: (err) => {
        console.error('Error loading profile:', err);
        this.snackBar.open('Erreur lors du chargement du profil', 'Fermer', { duration: 3000 });
      }
    });
  }

  updateProfile() {
    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      return;
    }

    this.isLoading.set(true);
    const formValue = this.profileForm.value;

    // For now, just show success. In a real app, you'd call an update endpoint
    this.snackBar.open('Fonctionnalité de mise à jour à implémenter', 'Fermer', { duration: 3000 });
    this.isLoading.set(false);
  }
}
