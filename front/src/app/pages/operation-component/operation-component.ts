import { Component, inject, OnInit, OnDestroy, signal, computed } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { map, Subscription } from 'rxjs';
import { DecimalPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CompteResponseDTO } from '../../dto/CompteResponseDTO';
import { TransactionResponseDTO } from '../../dto/TransactionResponseDTO';
import { ClientModel } from '../../models/Client.model';
import { LoginService } from '../../services/login/login-service';
import { TransactionService } from '../../services/transaction/transaction-service';
import { CompteService } from '../../services/compte-service/compte-service';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

@Component({
  selector: 'app-operation-component',
  imports: [
    DecimalPipe,
    DatePipe,
    FormsModule,
    MatSelectModule,
    MatFormFieldModule,
    MatButtonModule
  ],
  templateUrl: './operation-component.html',
  styleUrls: ['./operation-component.css'],
  standalone: true
})
export class OperationComponent implements OnInit, OnDestroy {
  // Injections
  route = inject(ActivatedRoute);
  router = inject(Router);
  loginService = inject(LoginService);
  transactionService = inject(TransactionService);
  compteService = inject(CompteService);
  snackBar = inject(MatSnackBar);

  // États avec signals
  isLoading = signal(false);
  numcompte = signal<string>('');
  compteDetails = signal<CompteResponseDTO | null>(null);
  operations = signal<TransactionResponseDTO[]>([]);
  selectedFilter = signal<string>('all');
  lastUpdate = signal<Date>(new Date());

  // Données client
  comptes: CompteResponseDTO[] = [];
  client = signal<ClientModel>(new ClientModel());

  // Computed properties
  filteredOperations = computed(() => {
    const filter = this.selectedFilter();
    const ops = this.operations();

    if (filter === 'all') return ops;
    return ops.filter(op => op.type.toLowerCase().includes(filter.toLowerCase()));
  });

  // Subscription
  private subscriptions = new Subscription();

  ngOnInit(): void {
    this.client.set(this.loginService.client() as ClientModel);
    this.loadData();
  }

  /**
   * Charge les données
   */
  loadData(): void {
    this.isLoading.set(true);

    this.subscriptions.add(
      this.route.params.pipe(
        map(params => params['numCompte'] ?? '')
      ).subscribe({
        next: (numCompte) => {
          this.numcompte.set(numCompte);
          this.loadCompteDetails(numCompte);
          this.loadOperations(numCompte);
          this.lastUpdate.set(new Date());
        },
        error: (err) => {
          console.error('Erreur lors du chargement des paramètres:', err);
          this.showError('Erreur lors du chargement des données');
          this.isLoading.set(false);
        }
      })
    );
  }

  /**
   * Charge les détails du compte depuis l'API
   */
  private loadCompteDetails(numCompte: string): void {
    this.subscriptions.add(
      this.compteService.getMesComptes().subscribe({
        next: (comptes) => {
          this.comptes = comptes;
          const compte = comptes.find((c: CompteResponseDTO) => c.num === numCompte);
          if (compte) {
            this.compteDetails.set(compte);
          }
        },
        error: (err) => {
          console.error('Erreur lors du chargement du compte:', err);
          this.showError('Erreur lors du chargement des détails du compte');
        }
      })
    );
  }

  /**
   * Charge les opérations depuis l'API
   */
  private loadOperations(numCompte: string): void {
    this.subscriptions.add(
      this.transactionService.getTransactionsCompte(numCompte).subscribe({
        next: (transactions) => {
          this.operations.set(transactions);
          this.isLoading.set(false);
          this.lastUpdate.set(new Date());
        },
        error: (err) => {
          console.error('Erreur lors du chargement des transactions:', err);
          // Si pas de transactions, on met une liste vide
          this.operations.set([]);
          this.isLoading.set(false);
        }
      })
    );
  }

  // Statistiques
  getDepotCount(): number {
    return this.operations().filter(op =>
      op.type === 'DEPOT' || op.type === 'VIREMENT_CREDIT'
    ).length;
  }

  getRetraitCount(): number {
    return this.operations().filter(op =>
      op.type === 'RETRAIT' || op.type === 'VIREMENT_DEBIT'
    ).length;
  }

  getVirementCount(): number {
    return this.operations().filter(op =>
      op.type.includes('VIREMENT')
    ).length;
  }

  getTotalOperations(): number {
    return this.operations().length;
  }

  getTotalDepotAmount(): number {
    return this.operations()
      .filter(op => op.type === 'DEPOT' || op.type === 'VIREMENT_CREDIT')
      .reduce((sum, op) => sum + op.montant, 0);
  }

  getTotalRetraitAmount(): number {
    return this.operations()
      .filter(op => op.type === 'RETRAIT' || op.type === 'VIREMENT_DEBIT')
      .reduce((sum, op) => sum + op.montant, 0);
  }

  getTotalVirementAmount(): number {
    return this.operations()
      .filter(op => op.type.includes('VIREMENT'))
      .reduce((sum, op) => sum + op.montant, 0);
  }

  getNetBalance(): number {
    const credits = this.getTotalDepotAmount();
    const debits = this.getTotalRetraitAmount();
    return credits - debits;
  }

  getTotalBalance(): number {
    return this.comptes?.reduce((total, compte) => total + compte.solde, 0) || 0;
  }

  getLastOperationDate(): Date {
    const ops = this.operations();
    if (ops.length === 0) return new Date();
    return new Date(Math.max(...ops.map(op => new Date(op.date).getTime())));
  }

  // Filtrage
  filterOperations(): void {
    console.log('Filtre activé:', this.selectedFilter());
  }

  getFilterLabel(filter: string): string {
    switch(filter) {
      case 'depot': return 'Dépôts';
      case 'retrait': return 'Retraits';
      case 'virement': return 'Virements';
      default: return 'Toutes les opérations';
    }
  }

  // Actions
  refreshOperations(): void {
    this.isLoading.set(true);
    this.loadOperations(this.numcompte());
    this.showSuccess('Liste actualisée');
  }

  exportOperations(): void {
    const operations = this.operations();
    const compte = this.compteDetails();
    const client = this.client();

    console.log('Export PDF - Operations:', operations.length);
    console.log('Export PDF - Compte:', compte);
    console.log('Export PDF - Client:', client);

    if (!compte || !client) {
      this.showError('Informations du compte ou client manquantes');
      return;
    }

    if (operations.length === 0) {
      this.showError('Aucune opération à exporter');
      return;
    }

    try {
      // Créer le document PDF
      const doc = new jsPDF();
      console.log('PDF document created');

      // Charger le logo
      const logoImg = new Image();
      logoImg.crossOrigin = 'anonymous';
      logoImg.src = '/EGBANK_remove_bg.png';

      logoImg.onload = () => {
        try {
          // Convertir l'image en base64 pour jsPDF
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');
          canvas.width = logoImg.width;
          canvas.height = logoImg.height;
          ctx?.drawImage(logoImg, 0, 0);
          const logoData = canvas.toDataURL('image/png');

          this.generatePDF(doc, operations, compte, client, logoData);
        } catch (imgError) {
          console.error('Erreur avec le logo:', imgError);
          // Générer le PDF sans logo
          this.generatePDF(doc, operations, compte, client, null);
        }
      };

      logoImg.onerror = () => {
        console.warn('Logo non chargé, génération sans logo');
        this.generatePDF(doc, operations, compte, client, null);
      };
    } catch (error: any) {
      console.error('Erreur lors de la génération du PDF:', error);
      this.showError('Erreur lors de la génération du PDF');
    }
  }

  private generatePDF(doc: jsPDF, operations: TransactionResponseDTO[], compte: CompteResponseDTO, client: ClientModel, logoData: string | null): void {

    // Couleurs
    const primaryColor: [number, number, number] = [245, 158, 11]; // Amber
    const secondaryColor: [number, number, number] = [59, 130, 246]; // Blue
    const textColor: [number, number, number] = [31, 41, 55]; // Gray-800
    const lightGray: [number, number, number] = [156, 163, 175]; // Gray-400

    // En-tête de la banque
    doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.rect(0, 0, 210, 35, 'F');

    // Logo
    if (logoData) {
      try {
        doc.addImage(logoData, 'PNG', 15, 5, 25, 25);
      } catch (logoError) {
        console.warn('Erreur ajout logo:', logoError);
      }
    }

    // Nom de la banque
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(20);
    doc.setFont('helvetica', 'bold');
    doc.text('EGA BANK', logoData ? 50 : 20, 18);

    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.text('Excellence bancaire • Sécurité • Innovation', logoData ? 50 : 20, 25);

    // Ligne décorative
    doc.setDrawColor(255, 255, 255);
    doc.setLineWidth(0.5);
    doc.line(15, 32, 195, 32);

    // Informations du relevé
    doc.setTextColor(textColor[0], textColor[1], textColor[2]);
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('RELEVÉ BANCAIRE', 105, 45, { align: 'center' });

    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text(`Période: ${new Date().toLocaleDateString('fr-FR')}`, 105, 55, { align: 'center' });

    // Informations client
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text('INFORMATIONS CLIENT', 20, 75);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text(`Nom: ${client.nom} ${client.prenom}`, 20, 85);
    doc.text(`Code client: ${client.code}`, 20, 92);
    doc.text(`Email: ${client.courriel}`, 20, 99);
    doc.text(`Téléphone: ${client.tel}`, 20, 106);

    // Informations compte
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text('INFORMATIONS COMPTE', 110, 75);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text(`Numéro de compte: ${compte.num}`, 110, 85);
    doc.text(`Type: ${compte.type === 'EPARGNE' ? 'Épargne' : 'Courant'}`, 110, 92);
    doc.text(`Solde actuel: ${this.formatAmount(compte.solde)} FCFA`, 110, 99);
    doc.text(`Date d'ouverture: ${new Date().toLocaleDateString('fr-FR')}`, 110, 106);

    // Statistiques du relevé
    const totalDepots = this.getTotalDepotAmount();
    const totalRetraits = this.getTotalRetraitAmount();
    const soldeFinal = compte.solde;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text('RÉSUMÉ DES TRANSACTIONS', 20, 125);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text(`Nombre total d'opérations: ${operations.length}`, 20, 135);
    doc.text(`Total dépôts: ${this.formatAmount(totalDepots)} FCFA`, 20, 142);
    doc.text(`Total retraits: ${this.formatAmount(totalRetraits)} FCFA`, 20, 149);
    doc.text(`Solde final: ${this.formatAmount(soldeFinal)} FCFA`, 20, 156);

    // Tableau des transactions
    const tableData = operations.map(op => [
      new Date(op.date).toLocaleDateString('fr-FR'),
      new Date(op.date).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
      this.getOperationTypeLabel(op.type),
      `${this.getAmountPrefix(op)}${this.formatAmount(op.montant)} FCFA`,
      op.compteNum
    ]);

    autoTable(doc, {
      head: [['Date', 'Heure', 'Opération', 'Montant', 'Compte']],
      body: tableData,
      startY: 170,
      styles: {
        fontSize: 8,
        cellPadding: 3,
      },
      headStyles: {
        fillColor: primaryColor,
        textColor: [255, 255, 255],
        fontStyle: 'bold',
      },
      alternateRowStyles: {
        fillColor: [249, 250, 251], // Gray-50
      },
      columnStyles: {
        0: { cellWidth: 25 },
        1: { cellWidth: 20 },
        2: { cellWidth: 35 },
        3: { cellWidth: 35 },
        4: { cellWidth: 30 },
      },
    });

    // Pied de page
    const pageHeight = doc.internal.pageSize.height;
    doc.setFontSize(8);
    doc.setTextColor(lightGray[0], lightGray[1], lightGray[2]);
    doc.text('EGA Bank International - Tous droits réservés', 20, pageHeight - 20);
    doc.text(`Généré le ${new Date().toLocaleDateString('fr-FR')} à ${new Date().toLocaleTimeString('fr-FR')}`, 20, pageHeight - 15);
    doc.text('Document confidentiel - Ne pas diffuser', 20, pageHeight - 10);

    // Numérotation des pages
    const pageCount = doc.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(lightGray[0], lightGray[1], lightGray[2]);
      doc.text(`Page ${i} sur ${pageCount}`, 180, pageHeight - 10);
    }

    // Télécharger le PDF
    const fileName = `releve-bancaire-${this.numcompte()}-${new Date().toISOString().split('T')[0]}.pdf`;
    doc.save(fileName);

    this.showSuccess('Relevé bancaire PDF téléchargé');
  }

  // Navigation
  depot(event: Event): void {
    event.preventDefault();
    if (this.numcompte()) {
      this.router.navigate(['/depot', this.numcompte()]);
    }
  }

  retrait(event: Event): void {
    event.preventDefault();
    if (this.numcompte()) {
      this.router.navigate(['/retrait', this.numcompte()]);
    }
  }

  virement(event: Event): void {
    event.preventDefault();
    if (this.numcompte()) {
      this.router.navigate(['/virement', this.numcompte()]);
    }
  }

  // Helper methods pour le template
  getOperationBgClass(type: string): string {
    if (type === 'DEPOT' || type === 'VIREMENT_CREDIT') {
      return 'from-emerald-500/20 to-emerald-600/10';
    }
    if (type === 'RETRAIT' || type === 'VIREMENT_DEBIT') {
      return 'from-red-500/20 to-red-600/10';
    }
    return 'from-blue-500/20 to-blue-600/10';
  }

  getOperationGradientClass(type: string): string {
    if (type === 'DEPOT' || type === 'VIREMENT_CREDIT') {
      return 'bg-gradient-to-br from-emerald-500/10 to-transparent';
    }
    if (type === 'RETRAIT' || type === 'VIREMENT_DEBIT') {
      return 'bg-gradient-to-br from-red-500/10 to-transparent';
    }
    return 'bg-gradient-to-br from-blue-500/10 to-transparent';
  }

  getOperationColorClass(type: string): string {
    if (type === 'DEPOT' || type === 'VIREMENT_CREDIT') {
      return 'text-emerald-400';
    }
    if (type === 'RETRAIT' || type === 'VIREMENT_DEBIT') {
      return 'text-red-400';
    }
    return 'text-blue-400';
  }

  getOperationIcon(type: string): string {
    switch(type) {
      case 'DEPOT': return 'add_circle';
      case 'RETRAIT': return 'remove_circle';
      case 'VIREMENT_CREDIT': return 'arrow_downward';
      case 'VIREMENT_DEBIT': return 'arrow_upward';
      default: return 'swap_horiz';
    }
  }

  getOperationTypeLabel(type: string): string {
    switch(type) {
      case 'DEPOT': return 'Dépôt';
      case 'RETRAIT': return 'Retrait';
      case 'VIREMENT_CREDIT': return 'Virement reçu';
      case 'VIREMENT_DEBIT': return 'Virement envoyé';
      default: return 'Opération';
    }
  }

  getAmountColorClass(operation: TransactionResponseDTO): string {
    if (operation.type === 'DEPOT' || operation.type === 'VIREMENT_CREDIT') {
      return 'text-emerald-400';
    }
    if (operation.type === 'RETRAIT' || operation.type === 'VIREMENT_DEBIT') {
      return 'text-red-400';
    }
    return 'text-gray-400';
  }

  getAmountIconClass(operation: TransactionResponseDTO): string {
    return this.getAmountColorClass(operation);
  }

  getAmountIcon(operation: TransactionResponseDTO): string {
    if (operation.type === 'DEPOT' || operation.type === 'VIREMENT_CREDIT') {
      return 'arrow_upward';
    }
    if (operation.type === 'RETRAIT' || operation.type === 'VIREMENT_DEBIT') {
      return 'arrow_downward';
    }
    return 'remove';
  }

  getAmountPrefix(operation: TransactionResponseDTO): string {
    if (operation.type === 'DEPOT' || operation.type === 'VIREMENT_CREDIT') {
      return '+';
    }
    if (operation.type === 'RETRAIT' || operation.type === 'VIREMENT_DEBIT') {
      return '-';
    }
    return '';
  }

  getStatusClasses(status: string): string {
    return 'bg-gradient-to-r from-emerald-500/10 to-emerald-600/5 border border-emerald-500/30 text-emerald-400';
  }

  getStatusIcon(status: string): string {
    return 'check_circle';
  }

  getStatusLabel(status: string): string {
    return 'Effectué';
  }

  showOperationDetails(operation: TransactionResponseDTO): void {
    const dateStr = new Date(operation.date).toLocaleDateString('fr-FR');
    alert(`Détails de l'opération:\n\n` +
          `Type: ${this.getOperationTypeLabel(operation.type)}\n` +
          `Montant: ${operation.montant} FCFA\n` +
          `Date: ${dateStr}\n` +
          `Compte: ${operation.compteNum}`);
  }

  private showSuccess(message: string): void {
    this.snackBar.open(message, 'Fermer', {
      duration: 3000,
      panelClass: ['success-snackbar']
    });
  }

  private showError(message: string): void {
    this.snackBar.open(message, 'Fermer', {
      duration: 5000,
      panelClass: ['error-snackbar']
    });
  }

  private formatAmount(amount: number): string {
    return amount.toFixed(2).replace('.', ',');
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }
}
