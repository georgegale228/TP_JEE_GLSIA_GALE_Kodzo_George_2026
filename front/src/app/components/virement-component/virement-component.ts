import { Component, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { TransactionService, VirementRequest } from '../../services/transaction/transaction-service';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { map, Subscription } from 'rxjs';
import { MatButton } from '@angular/material/button';

@Component({
  selector: 'app-virement-component',
  imports: [
    FormsModule,
    MatButton,
    ReactiveFormsModule,
    RouterLink  // Ajoutez cette ligne
  ],
  templateUrl: './virement-component.html',
  styleUrls: ['./virement-component.css'],
  standalone: true
})
export class VirementComponent implements OnInit, OnDestroy {

  transactionService = inject(TransactionService);
  fb = inject(FormBuilder);
  route = inject(ActivatedRoute);
  router = inject(Router);

  routeSubscription = new Subscription();

  numcompte = signal<string>('');
  message = signal<string>('');
  error = signal<string>('');
  isLoading = signal<boolean>(false);

  formGroup = this.fb.group({
    numCompteDest: ['', [
      Validators.required,
      Validators.pattern(/^[A-Z]{2}\d{2}\s?[A-Z0-9\s]{8,34}$/i)
    ]],
    montant: [null as number | null, [
      Validators.required,
      Validators.min(100),
      Validators.pattern(/^\d+(\.\d{1,2})?$/)
    ]]
  });

  ngOnInit(): void {
    this.routeSubscription = this.route
      .params
      .pipe(
        map(params => params['numCompte'] ?? '')
      )
      .subscribe(numcompte => {
        this.numcompte.set(numcompte);
      });
  }

  effectuerVirement(event: Event) {
    event.preventDefault();

    if (this.formGroup.invalid) {
      // Marquer tous les champs comme touchés pour afficher les erreurs
      Object.keys(this.formGroup.controls).forEach(key => {
        const control = this.formGroup.get(key);
        control?.markAsTouched();
      });
      return;
    }

    const virementRequest: VirementRequest = {
      numCompteSource: this.numcompte(),
      numCompteDest: this.formGroup.value.numCompteDest!,
      montant: this.formGroup.value.montant!
    };

    this.isLoading.set(true);
    this.message.set('');
    this.error.set('');

    this.transactionService.virement(virementRequest).subscribe({
      next: res => {
        const successMessage = `Virement de ${virementRequest.montant} € effectué avec succès`;
        this.message.set(successMessage);
        this.formGroup.reset();

        // Redirection après 3 secondes
        setTimeout(() => {
          this.router.navigate(['/operations', this.numcompte()]);
        }, 3000);
      },
      error: err => {
        const errorMessage = err.error?.message || 'Erreur lors du virement. Veuillez réessayer.';
        this.error.set(errorMessage);
      },
      complete: () => {
        this.isLoading.set(false);
      }
    });
  }

  ngOnDestroy(): void {
    this.routeSubscription.unsubscribe();
  }
}
