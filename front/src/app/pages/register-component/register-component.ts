import { Component, inject, signal, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators, AbstractControl } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { LoginService } from '../../services/login/login-service';
import { MatError, MatFormField, MatHint, MatInput, MatLabel } from '@angular/material/input';
import { MatOption, MatSelect } from '@angular/material/select';
import { InscriptionRequest } from '../../models/inscription-request';
import { Router, RouterLink } from '@angular/router';
import { MatIcon } from '@angular/material/icon';
import { MatCheckbox } from '@angular/material/checkbox';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-register-component',
  imports: [
    ReactiveFormsModule,
    CommonModule,
    MatFormField,
    MatError,
    MatLabel,
    MatInput,
    MatSelect,
    MatOption,
    MatIcon,
    MatCheckbox,
    MatHint,
    RouterLink
  ],
  templateUrl: './register-component.html',
  styleUrls: ['./register-component.css'],
  standalone: true
})
export class RegisterComponent implements OnInit, OnDestroy {
  router = inject(Router);
  loginService = inject(LoginService);
  fb = inject(FormBuilder);

  // Messages
  messageError = "";
  successMessage = "";

  // États
  isSubmitting = false;
  hidePassword = true;
  maxDate: Date = new Date();

  // Progression
  progress = signal(0);

  // Subscription
  private subscription?: Subscription;

  // Validateur personnalisé pour téléphone
  phoneValidator(control: AbstractControl): { [key: string]: boolean } | null {
    const value = control.value;
    if (!value) return null;

    // Supprimer les espaces et caractères spéciaux
    const cleanValue = value.replace(/\D/g, '');

    // Vérifier si c'est un numéro tunisien valide (8 chiffres, commence par 2,4,5,7,8,9)
    const validPrefixes = ['2', '4', '5', '7', '8', '9'];
    const isValid = /^[0-9]{8}$/.test(cleanValue) && validPrefixes.includes(cleanValue.charAt(0));

    return isValid ? null : { invalidPhone: true };
  }

  registerformGroup = this.fb.group({
    nom: ['', [Validators.required, Validators.minLength(2)]],
    prenom: ['', [Validators.required, Validators.minLength(2)]],
    dateNais: ['', [Validators.required]],
    sexe: ['', [Validators.required]],
    adresse: ['', [Validators.required, Validators.minLength(5)]],
    tel: ['', [
      Validators.required,
      this.phoneValidator.bind(this)
    ]],
    nationalite: ['', [Validators.required, Validators.minLength(3)]],
    courriel: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    acceptTerms: [false, [Validators.requiredTrue]]
  });

  client = this.loginService.client;

  ngOnInit() {
    // Initialiser la progression
    this.updateProgress();

    // S'abonner aux changements du formulaire pour mettre à jour la progression
    this.subscription = this.registerformGroup.valueChanges.subscribe(() => {
      this.updateProgress();
    });
  }

  submit(event: Event) {
    console.log('Formulaire soumis');
    event.preventDefault();

    // Vérifier la validité du formulaire
    if (this.registerformGroup.invalid) {
      console.log('Formulaire invalide, validation des champs...');
      Object.keys(this.registerformGroup.controls).forEach(key => {
        const control = this.registerformGroup.get(key);
        control?.markAsTouched();
        control?.markAsDirty();
      });
      return;
    }

    this.isSubmitting = true;
    this.messageError = "";
    this.successMessage = "";

    const inscriptionRequest: InscriptionRequest = {
      nom: this.registerformGroup.value.nom!,
      prenom: this.registerformGroup.value.prenom!,
      dateNais: new Date(this.registerformGroup.value.dateNais!).toISOString(),
      sexe: this.registerformGroup.value.sexe!,
      adresse: this.registerformGroup.value.adresse!,
      tel: this.registerformGroup.value.tel!.replace(/\D/g, ''), // Nettoyer le numéro
      nationalite: this.registerformGroup.value.nationalite!,
      courriel: this.registerformGroup.value.courriel!.toLowerCase(),
      password: this.registerformGroup.value.password!
    };

    console.log('Données envoyées:', inscriptionRequest);

    this.loginService.register(inscriptionRequest).subscribe({
      next: (client) => {
        console.log("Inscription réussie :", client);
        this.successMessage = "Inscription réussie ! Redirection vers la page de connexion...";
        this.registerformGroup.reset();

        // Redirection après 2 secondes
        setTimeout(() => {
          this.router.navigate(["/login"]);
        }, 2000);
      },
      error: (error) => {
        console.error('Erreur d\'inscription:', error);
        this.isSubmitting = false;

        if (error.status === 409) {
          this.messageError = error.error?.message || "Cet email est déjà utilisé.";
        } else if (error.status === 400) {
          this.messageError = error.error?.message || "Données invalides. Veuillez vérifier vos informations.";
        } else if (error.status === 0) {
          this.messageError = "Erreur de connexion. Vérifiez votre réseau.";
        } else {
          this.messageError = error.error?.message || 'Erreur lors de l\'inscription. Veuillez réessayer.';
        }
      },
      complete: () => {
        this.isSubmitting = false;
      }
    });
  }

  updateProgress() {
    const totalFields = 10;
    let completedFields = 0;

    Object.keys(this.registerformGroup.controls).forEach(key => {
      if (key === 'acceptTerms') return;

      const control = this.registerformGroup.get(key);
      if (control?.valid && control.value && control.value.toString().trim() !== '') {
        completedFields++;
      }
    });

    const progressPercentage = Math.round((completedFields / totalFields) * 100);
    this.progress.set(progressPercentage);

    // Mettre à jour la barre de progression dans le DOM
    setTimeout(() => {
      const progressBar = document.getElementById('progressBar');
      const progressPercentageElement = document.getElementById('progressPercentage');

      if (progressBar) {
        progressBar.style.width = `${progressPercentage}%`;
      }
      if (progressPercentageElement) {
        progressPercentageElement.textContent = `${progressPercentage}%`;
      }
    }, 0);
  }

  isFieldValid(name: string) {
    const formControl = this.registerformGroup.get(name);
    return formControl?.invalid && (formControl?.dirty || formControl?.touched);
  }

  ngOnDestroy() {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }
}
