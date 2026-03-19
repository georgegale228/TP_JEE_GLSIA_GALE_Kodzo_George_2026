import { Component, inject, OnInit, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { DatePipe, DecimalPipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ClientDTO } from '../../dto/ClientDTO';
import { CompteResponseDTO } from '../../dto/CompteResponseDTO';
import { TransactionResponseDTO } from '../../dto/TransactionResponseDTO';

@Component({
  selector: 'app-admin-component',
  templateUrl: './admin-component.html',
  styleUrl: './admin-component.css',
  imports: [DatePipe, DecimalPipe, ReactiveFormsModule]
})
export class AdminComponent implements OnInit {
  http = inject(HttpClient);
  snackBar = inject(MatSnackBar);
  fb = inject(FormBuilder);

  activeTab = signal<string>('clients');
  showCreateClientForm = signal<boolean>(false);
  editingClient = signal<ClientDTO | null>(null);
  clients = signal<ClientDTO[]>([]);
  comptes = signal<CompteResponseDTO[]>([]);
  transactions = signal<TransactionResponseDTO[]>([]);

  clientForm = this.fb.group({
    nom: ['', Validators.required],
    prenom: ['', Validators.required],
    courriel: ['', [Validators.required, Validators.email]],
    tel: ['', Validators.required],
    dateNais: ['', Validators.required],
    sexe: ['', Validators.required],
    adresse: [''],
    nationalite: ['']
  });

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    // Load clients
    this.http.get<ClientDTO[]>('http://localhost:8080/api/auth/clients').subscribe({
      next: (data) => this.clients.set(data),
      error: (err) => console.error('Error loading clients:', err)
    });

    // Load comptes
    this.http.get<CompteResponseDTO[]>('http://localhost:8080/api/auth/comptes/all').subscribe({
      next: (data) => this.comptes.set(data),
      error: (err) => console.error('Error loading comptes:', err)
    });

    // Load transactions
    this.http.get<TransactionResponseDTO[]>('http://localhost:8080/api/auth/transactions/all').subscribe({
      next: (data) => this.transactions.set(data),
      error: (err) => console.error('Error loading transactions:', err)
    });
  }

  createClient() {
    if (this.clientForm.valid) {
      const clientData = this.clientForm.value;
      const url = this.editingClient() ? `http://localhost:8080/api/auth/clients/${this.editingClient()!.id}` : 'http://localhost:8080/api/auth/clients/admin';
      const method = this.editingClient() ? 'put' : 'post';

      this.http[method](url, clientData).subscribe({
        next: () => {
          const action = this.editingClient() ? 'modifié' : 'créé';
          this.snackBar.open(`Client ${action} avec succès${!this.editingClient() ? ' (mot de passe temporaire: TempPass123!)' : ''}`, 'Fermer', { duration: 5000 });
          this.clientForm.reset();
          this.showCreateClientForm.set(false);
          this.editingClient.set(null);
          this.loadData();
        },
        error: (err) => {
          console.error('Error saving client:', err);
          this.snackBar.open('Erreur lors de la sauvegarde du client', 'Fermer', { duration: 3000 });
        }
      });
    }
  }

  editClient(client: ClientDTO) {
    this.editingClient.set(client);
    this.clientForm.patchValue({
      nom: client.nom,
      prenom: client.prenom,
      courriel: client.courriel,
      tel: client.tel,
      dateNais: client.dateNais ? new Date(client.dateNais).toISOString().split('T')[0] : '',
      sexe: client.sexe,
      adresse: client.adresse,
      nationalite: client.nationalite
    });
    this.showCreateClientForm.set(true);
  }

  cancelEdit() {
    this.editingClient.set(null);
    this.clientForm.reset();
    this.showCreateClientForm.set(false);
  }

  deleteClient(id: number) {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce client ?')) {
      this.http.delete(`http://localhost:8080/api/auth/clients/${id}`).subscribe({
        next: () => {
          this.snackBar.open('Client supprimé avec succès', 'Fermer', { duration: 3000 });
          this.loadData();
        },
        error: (err) => {
          console.error('Error deleting client:', err);
          this.snackBar.open('Erreur lors de la suppression du client', 'Fermer', { duration: 3000 });
        }
      });
    }
  }

  deleteCompte(id: number) {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce compte ?')) {
      this.http.delete(`http://localhost:8080/api/auth/comptes/${id}`).subscribe({
        next: () => {
          this.snackBar.open('Compte supprimé avec succès', 'Fermer', { duration: 3000 });
          this.loadData();
        },
        error: (err) => {
          console.error('Error deleting compte:', err);
          this.snackBar.open('Erreur lors de la suppression du compte', 'Fermer', { duration: 3000 });
        }
      });
    }
  }
}
