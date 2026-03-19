import {Component, inject, OnDestroy, OnInit, signal} from '@angular/core';
import {FormBuilder, ReactiveFormsModule, Validators} from '@angular/forms';
import {map, Subscription} from 'rxjs';
import {ActivatedRoute, Router, RouterLink} from '@angular/router';
import {TransactionRequest, TransactionService} from '../../services/transaction/transaction-service';
import {MatButton} from '@angular/material/button';

@Component({
  selector: 'app-depot-component',
  imports: [
    ReactiveFormsModule,
    MatButton,
    RouterLink  // Ajouter RouterLink ici
  ],
  templateUrl: './depot-component.html',
  styleUrls: ['./depot-component.css'],
  standalone: true
})
export class DepotComponent implements OnDestroy, OnInit {

  transactionService = inject(TransactionService);
  fb = inject(FormBuilder);
  route = inject(ActivatedRoute);
  router = inject(Router);  // Ajouter Router

  routeSubscription = new Subscription();

  numcompte = "";
  message = signal<string>('');
  error = signal<string>('');

  formGroup = this.fb.group({
    montant: [null as number | null, [  // Modifier le type pour accepter null
      Validators.required,
      Validators.min(100)
    ]]
  });

  ngOnInit(): void {
    this.routeSubscription = this.route
      .params
      .pipe(
        map(params => params['numCompte'] ?? '')
      )
      .subscribe(numcompte => {
        this.numcompte = (numcompte);
      });
  }

  // Méthode helper pour définir le montant
  setAmount(amount: number): void {
    this.formGroup.get('montant')?.setValue(amount);
  }

  effectuerDepot(event: Event) {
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

    const depotRequest: TransactionRequest = {
      numCompte: this.numcompte,
      montant: montantValue
    };

    this.message.set('');
    this.error.set('');

    this.transactionService.depot(depotRequest).subscribe({
      next: res => {
        this.message.set('Dépôt effectué avec succès');
        this.formGroup.reset();

        // Redirection après 3 secondes
        setTimeout(() => {
          this.router.navigate(['/operations', this.numcompte]);
        }, 3000);
      },
      error: _ => {
        this.error.set('Erreur lors du dépôt. Veuillez réessayer.');
      }
    });
  }

  ngOnDestroy(): void {
    this.routeSubscription.unsubscribe();
  }
}
