import { Component, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from "@angular/forms";
import { TransactionRequest, TransactionService } from '../../services/transaction/transaction-service';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { map, Subscription } from 'rxjs';
import { MatButton } from '@angular/material/button';
import { DatePipe, DecimalPipe } from '@angular/common';
import { CompteService } from '../../services/compte-service/compte-service';
import { CompteResponseDTO } from '../../dto/CompteResponseDTO';

@Component({
  selector: 'app-retrait-component',
  imports: [
    FormsModule,
    ReactiveFormsModule,
    MatButton,
    RouterLink,
    DecimalPipe,
    DatePipe
  ],
  templateUrl: './retrait-component.html',
  styleUrls: ['./retrait-component.css']
})
export class RetraitComponent implements OnInit, OnDestroy {

  // Services
  transactionService = inject(TransactionService);
  compteService = inject(CompteService);
  fb = inject(FormBuilder);
  route = inject(ActivatedRoute);
  router = inject(Router);

  // Subscriptions
  routeSubscription = new Subscription();

  // Signals
  numcompte = signal<string>('');
  message = signal<string>('');
  error = signal<string>('');
  isLoading = signal<boolean>(false);
  lastUpdate = signal<Date>(new Date());

  // Solde local (en attendant un service partagé)
  soldeDisponible = signal<number>(0.75);

  // Form
  formGroup = this.fb.group({
    montant: [null as number | null, [
      Validators.required,
      Validators.min(100),
      this.validateSoldeDisponible.bind(this)
    ]],
    typeRetrait: ['dab'],
    description: ['']
  });

  ngOnInit(): void {
    this.routeSubscription = this.route
      .params
      .pipe(
        map(params => params['numCompte'] ?? '')
      )
      .subscribe(numcompte => {
        this.numcompte.set(numcompte);
        if (numcompte) {
          this.loadAccountBalance(numcompte);
        }
      });
  }

  /**
   * Charge le solde du compte depuis l'API
   */
  private loadAccountBalance(numcompte: string): void {
    this.isLoading.set(true);

    this.compteService.getMesComptes().subscribe({
      next: (comptes: CompteResponseDTO[]) => {
        // Trouver le compte spécifique
        const compte = comptes.find(c => c.num === numcompte);
        if (compte) {
          this.soldeDisponible.set(compte.solde);
          console.log('Solde chargé depuis la base de données:', compte.solde);
        } else {
          console.error('Compte non trouvé:', numcompte);
          this.soldeDisponible.set(0);
        }
        this.isLoading.set(false);
        this.lastUpdate.set(new Date());
      },
      error: (err) => {
        console.error('Erreur lors du chargement du solde:', err);
        this.soldeDisponible.set(0);
        this.isLoading.set(false);
      }
    });
  }

  /**
   * Validateur personnalisé pour vérifier le solde disponible
   */
  private validateSoldeDisponible(control: any): { [key: string]: boolean } | null {
    if (!control.value) return null;

    const montant = parseFloat(control.value);
    const soldeDisponible = this.soldeDisponible();

    if (montant > soldeDisponible) {
      return { insufficientFunds: true };
    }
    return null;
  }

  /**
   * Helper pour définir un montant rapide
   */
  setQuickAmount(amount: number): void {
    this.formGroup.get('montant')?.setValue(amount);
  }

  /**
   * Effectue le retrait
   */
  effectuerRetrait(event: Event): void {
    event.preventDefault();

    if (this.formGroup.invalid) {
      // Marquer tous les champs comme touchés pour afficher les erreurs
      Object.keys(this.formGroup.controls).forEach(key => {
        const control = this.formGroup.get(key);
        control?.markAsTouched();
      });
      return;
    }

    const montantValue = this.formGroup.value.montant;
    if (montantValue === null || montantValue === undefined) {
      this.error.set('Le montant est requis');
      return;
    }

    const retraitRequest: TransactionRequest = {
      numCompte: this.numcompte(),
      montant: montantValue,
    };

    this.isLoading.set(true);
    this.message.set('');
    this.error.set('');

    this.transactionService.retrait(retraitRequest).subscribe({
      next: (res) => {
        const successMessage = `Retrait de ${retraitRequest.montant} € effectué avec succès`;
        this.message.set(successMessage);

        // Mettre à jour le solde local
        this.soldeDisponible.update(solde => solde - montantValue);

        // Réinitialiser le formulaire
        this.formGroup.reset({ typeRetrait: 'dab' });
        this.lastUpdate.set(new Date());

        // Redirection après 3 secondes
        setTimeout(() => {
          this.router.navigate(['/operations', this.numcompte()]);
        }, 3000);
      },
      error: (err) => {
        const errorMessage = err.error?.message || 'Erreur lors du retrait. Veuillez réessayer.';
        this.error.set(errorMessage);
      },
      complete: () => {
        this.isLoading.set(false);
      }
    });
  }

  /**
   * Génère des suggestions de montants basées sur le solde
   */
  getSuggestedAmounts(): number[] {
    const solde = this.soldeDisponible();
    const suggestions: number[] = [];

    // Ajoute des montants standard si le solde est suffisant
    if (solde >= 1000) {
      suggestions.push(100, 200, 500, 1000);
    } else if (solde >= 500) {
      suggestions.push(100, 200, 500);
    } else if (solde >= 200) {
      suggestions.push(100, 200);
    } else if (solde >= 100) {
      suggestions.push(100);
    }

    // Ajoute un montant personnalisé (70% du solde, arrondi à 10€)
    const customAmount = Math.floor(solde * 0.7 / 10) * 10;
    if (customAmount >= 100 && customAmount <= solde) {
      suggestions.push(customAmount);
    }

    // Retourne les suggestions uniques et filtrées
    return suggestions.filter((amount, index, self) =>
      amount <= solde && self.indexOf(amount) === index
    ).slice(0, 4); // Maximum 4 suggestions
  }

  /**
   * Formatte le solde pour l'affichage
   */
  getSoldeFormate(): string {
    return `${this.soldeDisponible().toFixed(2)} €`;
  }

  /**
   * Retourne la couleur CSS pour le solde
   */
  getSoldeColor(): string {
    return this.soldeDisponible() >= 0 ? 'text-emerald-400' : 'text-red-400';
  }

  /**
   * Calcule le nouveau solde après retrait (avec vérification null)
   */
  getNouveauSolde(): number {
    const montant = this.formGroup.get('montant')?.value;
    // Vérifier si montant est null ou undefined
    if (montant === null || montant === undefined) {
      return this.soldeDisponible();
    }
    return this.soldeDisponible() - montant;
  }

  /**
   * Vérifie si le montant est valide et > 0 (pour l'affichage conditionnel)
   */
  montantEstValide(): boolean {
    const montant = this.formGroup.get('montant')?.value;
    return montant !== null && montant !== undefined && montant > 0;
  }

  /**
   * Retourne le montant actuel (avec valeur par défaut)
   */
  getMontantActuel(): number {
    return this.formGroup.get('montant')?.value || 0;
  }

  /**
   * Retourne le type de retrait formaté
   */
  getTypeRetraitFormate(): string {
    const type = this.formGroup.get('typeRetrait')?.value;
    switch(type) {
      case 'dab': return 'Distributeur';
      case 'agence': return 'Agence';
      case 'mobile': return 'Mobile';
      default: return 'Distributeur';
    }
  }

  ngOnDestroy(): void {
    this.routeSubscription.unsubscribe();
  }
}
