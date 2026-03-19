import { Component, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CompteService } from '../../services/compte-service/compte-service';
import { Subscription } from 'rxjs';
import { CreateCompte } from '../../models/create-compte';
import { CompteResponseDTO } from '../../dto/CompteResponseDTO';
import { DatePipe, DecimalPipe } from '@angular/common';
import { ClientModel } from '../../models/Client.model';
import { LoginService } from '../../services/login/login-service';
import { Router } from '@angular/router';
import { MatButton } from '@angular/material/button';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-compte-component',
  imports: [
    ReactiveFormsModule,
    MatButton,
    DecimalPipe,
    DatePipe
  ],
  templateUrl: './compte-component.html',
  styleUrls: ['./compte-component.css'],
  standalone: true
})
export class CompteComponent implements OnInit, OnDestroy {

  // Services
  router = inject(Router);
  compteService = inject(CompteService);
  loginService = inject(LoginService);
  fb = inject(FormBuilder);
  snackBar = inject(MatSnackBar);

  // Données
  comptes: CompteResponseDTO[] = [];
  client = signal<ClientModel>(new ClientModel());

  // États
  isSubmitting = false;
  isLoading = false;

  // Types de compte pour le formulaire
  accountTypes = [
    {
      value: 'COURANT',
      label: 'Compte Courant',
      description: 'Pour vos transactions quotidiennes',
      icon: 'account_balance',
      colorClass: 'text-blue-400',
      bgClass: 'bg-gradient-to-br from-blue-500/20 to-blue-600/10',
      gradientClass: 'bg-gradient-to-br from-blue-500 to-blue-600',
      badgeClass: 'bg-blue-500/20 text-blue-400',
      badgeText: 'Illimité'
    },
    {
      value: 'EPARGNE',
      label: 'Compte Épargne',
      description: 'Faites fructifier votre argent',
      icon: 'savings',
      colorClass: 'text-emerald-400',
      bgClass: 'bg-gradient-to-br from-emerald-500/20 to-emerald-600/10',
      gradientClass: 'bg-gradient-to-br from-emerald-500 to-emerald-600',
      badgeClass: 'bg-emerald-500/20 text-emerald-400',
      badgeText: '+2.5%'
    }
  ];

  // Formulaires
  formGroup = this.fb.group({
    accountForm: ['', [Validators.required]]
  });

  // Subscriptions
  private subscriptions = new Subscription();

  ngOnInit() {
    this.loadComptes();
    this.client.set(<ClientModel>this.loginService.client());
  }

  /**
   * Charge la liste des comptes depuis le serveur
   */
  loadComptes(): void {
    this.isLoading = true;
    this.subscriptions.add(
      this.compteService.getMesComptes().subscribe({
        next: (res) => {
          this.comptes = res;
          this.isLoading = false;
        },
        error: (err) => {
          console.error('Erreur lors du chargement des comptes:', err);
          this.showError('Erreur lors du chargement des comptes');
          this.isLoading = false;
        }
      })
    );
  }

  /**
   * Soumission du formulaire de création de compte
   */
  submit(event: Event): void {
    event.preventDefault();

    if (this.formGroup.invalid) {
      this.formGroup.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;

    const createCompte: CreateCompte = {
      accountForm: this.formGroup.value.accountForm!
    };

    this.subscriptions.add(
      this.compteService.createCompte(createCompte).subscribe({
        next: (response) => {
          this.showSuccess('Compte créé avec succès !');
          this.formGroup.reset();
          this.loadComptes(); // Recharger la liste
        },
        error: (err) => {
          console.error('Erreur lors de la création du compte:', err);
          this.showError(err.error?.message || 'Erreur lors de la création du compte');
        },
        complete: () => {
          this.isSubmitting = false;
        }
      })
    );
  }

  /**
   * Redirection vers la page des opérations
   */
  redirect(numeroCompte: string): void {
    this.router.navigate(['/operations', numeroCompte]);
  }

  /**
   * Obtient la description du type de compte
   */
  getAccountTypeDescription(type: string): string {
    return type === 'COURANT'
      ? 'Pour transactions quotidiennes'
      : 'Épargne à taux préférentiel';
  }

  /**
   * Calcule le solde total de tous les comptes
   */
  getTotalBalance(): number {
    return this.comptes?.reduce((total, compte) => total + compte.solde, 0) || 0;
  }

  /**
   * Compte le nombre de comptes par type
   */
  getCountByType(type: 'COURANT' | 'EPARGNE'): number {
    return this.comptes?.filter(compte => compte.type === type).length || 0;
  }

  /**
   * Récupère la date de dernière mise à jour
   */
  getLastUpdate(): Date {
    // Retourne la date actuelle ou la date de la dernière mise à jour réelle
    return new Date();
  }

  /**
   * Copie le numéro de compte dans le presse-papiers
   */
  copyToClipboard(text: string): void {
    navigator.clipboard.writeText(text).then(() => {
      this.showSuccess('Numéro de compte copié !');
    }).catch(err => {
      console.error('Erreur lors de la copie:', err);
      this.showError('Erreur lors de la copie');
    });
  }

  /**
   * Actualise la liste des comptes
   */
  getComptes(): void {
    this.loadComptes();
    this.showSuccess('Liste actualisée');
  }

  /**
   * Formate le numéro de compte pour l'affichage
   */
  formatAccountNumber(num: string): string {
    if (num.length > 8) {
      return num.substring(0, 8) + '...';
    }
    return num;
  }

  /**
   * Fait défiler jusqu'au formulaire
   */
  scrollToForm(): void {
    const formElement = document.querySelector('form');
    if (formElement) {
      formElement.scrollIntoView({ behavior: 'smooth' });
    }
  }

  /**
   * Affiche une notification de succès
   */
  private showSuccess(message: string): void {
    this.snackBar.open(message, 'Fermer', {
      duration: 3000,
      panelClass: ['success-snackbar']
    });
  }

  /**
   * Affiche une notification d'erreur
   */
  private showError(message: string): void {
    this.snackBar.open(message, 'Fermer', {
      duration: 5000,
      panelClass: ['error-snackbar']
    });
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }
}
