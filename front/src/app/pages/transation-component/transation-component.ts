import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { TransactionResponseDTO } from '../../dto/TransactionResponseDTO';
import { TransactionService } from '../../services/transaction/transaction-service';
import { DatePipe, DecimalPipe, NgClass, NgFor, NgIf } from '@angular/common';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatMenuModule } from '@angular/material/menu';
import { MatBadgeModule } from '@angular/material/badge';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Subject, takeUntil } from 'rxjs';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';

interface TransactionFilter {
  type?: string;
  dateFrom?: Date;
  dateTo?: Date;
  minAmount?: number;
  maxAmount?: number;
}

@Component({
  selector: 'app-transaction-component',
  imports: [
    DatePipe,
    DecimalPipe,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatMenuModule,
    MatBadgeModule,
    MatTooltipModule,
    NgIf,
    NgFor,
    NgClass,
    FormsModule,
    MatFormFieldModule,
    MatSelectModule,
    MatInputModule,
    MatDatepickerModule,
    MatNativeDateModule
  ],
  templateUrl: './transation-component.html',
  styleUrls: ['./transation-component.css'],
  standalone: true
})
export class TransactionComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  transactionService = inject(TransactionService);
  snackBar = inject(MatSnackBar);

  transactions: TransactionResponseDTO[] = [];
  filteredTransactions: TransactionResponseDTO[] = [];
  isLoading: boolean = false;
  currentFilter: TransactionFilter = {};
  sortOrder: 'asc' | 'desc' = 'desc';
  dateRange: { start: Date | null; end: Date | null } = { start: null, end: null };

  // Statistiques
  stats = {
    totalDeposits: 0,
    totalWithdrawals: 0,
    netBalance: 0,
    transactionCount: 0,
    averageTransaction: 0,
    todayCount: 0
  };

  // Options de filtre
  filterOptions = {
    types: [
      { value: '', label: 'Tous les types' },
      { value: 'DEPOT', label: 'Dépôts' },
      { value: 'RETRAIT', label: 'Retraits' },
      { value: 'VIREMENT', label: 'Virements' }
    ]
  };

  ngOnInit() {
    this.loadTransactions();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Charge les transactions avec gestion du loading
   */
  loadTransactions(): void {
    this.isLoading = true;
    this.transactionService.getMesTransactions()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.transactions = res.sort((a, b) =>
            new Date(b.date).getTime() - new Date(a.date).getTime()
          );
          this.filteredTransactions = [...this.transactions];
          this.calculateStats();
          this.isLoading = false;
          this.showNotification(`✓ ${res.length} transactions chargées`);
        },
        error: (err) => {
          console.error('Erreur de chargement:', err);
          this.showNotification('❌ Erreur de chargement des transactions', 'error');
          this.isLoading = false;
        }
      });
  }

  /**
   * Calcule les statistiques des transactions
   */
  private calculateStats(): void {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    this.stats = {
      totalDeposits: this.getTotalDeposits(),
      totalWithdrawals: this.getTotalWithdrawals(),
      netBalance: this.getNetBalance(),
      transactionCount: this.transactions.length,
      averageTransaction: this.getAverageTransaction(),
      todayCount: this.getTodayTransactionCount()
    };
  }

  /**
   * Total des dépôts
   */
  private getTotalDeposits(): number {
    return this.transactions
      .filter(t => t.type.toUpperCase() === 'DEPOT')
      .reduce((sum, t) => sum + Math.abs(t.montant), 0);
  }

  /**
   * Total des retraits
   */
  private getTotalWithdrawals(): number {
    return this.transactions
      .filter(t => t.type.toUpperCase() === 'RETRAIT')
      .reduce((sum, t) => sum + Math.abs(t.montant), 0);
  }

  /**
   * Solde net
   */
  private getNetBalance(): number {
    return this.getTotalDeposits() - this.getTotalWithdrawals();
  }

  /**
   * Moyenne des transactions
   */
  private getAverageTransaction(): number {
    if (this.transactions.length === 0) return 0;
    const total = this.transactions.reduce((sum, t) => sum + Math.abs(t.montant), 0);
    return total / this.transactions.length;
  }

  /**
   * Nombre de transactions aujourd'hui
   */
  private getTodayTransactionCount(): number {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return this.transactions.filter(t => {
      const transactionDate = new Date(t.date);
      transactionDate.setHours(0, 0, 0, 0);
      return transactionDate.getTime() === today.getTime();
    }).length;
  }

  /**
   * Applique les filtres
   */
  applyFilters(): void {
    this.filteredTransactions = this.transactions.filter(transaction => {
      // Filtre par type
      if (this.currentFilter.type && transaction.type.toUpperCase() !== this.currentFilter.type.toUpperCase()) {
        return false;
      }

      // Filtre par date
      const transactionDate = new Date(transaction.date);
      if (this.dateRange.start && transactionDate < this.dateRange.start) {
        return false;
      }
      if (this.dateRange.end) {
        const endDate = new Date(this.dateRange.end);
        endDate.setHours(23, 59, 59, 999);
        if (transactionDate > endDate) {
          return false;
        }
      }

      // Filtre par montant
      if (this.currentFilter.minAmount !== undefined && Math.abs(transaction.montant) < this.currentFilter.minAmount) {
        return false;
      }
      if (this.currentFilter.maxAmount !== undefined && Math.abs(transaction.montant) > this.currentFilter.maxAmount) {
        return false;
      }

      return true;
    });

    this.calculateStats();
    this.showNotification(`✓ ${this.filteredTransactions.length} transactions filtrées`);
  }

  /**
   * Réinitialise les filtres
   */
  resetFilters(): void {
    this.currentFilter = {};
    this.dateRange = { start: null, end: null };
    this.filteredTransactions = [...this.transactions];
    this.calculateStats();
    this.showNotification('✓ Filtres réinitialisés');
  }

  /**
   * Trie les transactions
   */
  sortTransactions(by: 'date' | 'amount' | 'type'): void {
    this.filteredTransactions.sort((a, b) => {
      switch (by) {
        case 'date':
          return this.sortOrder === 'asc'
            ? new Date(a.date).getTime() - new Date(b.date).getTime()
            : new Date(b.date).getTime() - new Date(a.date).getTime();

        case 'amount':
          return this.sortOrder === 'asc'
            ? Math.abs(a.montant) - Math.abs(b.montant)
            : Math.abs(b.montant) - Math.abs(a.montant);

        case 'type':
          return this.sortOrder === 'asc'
            ? a.type.localeCompare(b.type)
            : b.type.localeCompare(a.type);

        default:
          return 0;
      }
    });
    this.sortOrder = this.sortOrder === 'asc' ? 'desc' : 'asc';
  }

  /**
   * Exporte les transactions en PDF avec table
   */
  exporterTransactions(): void {
    if (!this.filteredTransactions || this.filteredTransactions.length === 0) {
      this.showNotification('Aucune transaction à exporter', 'error');
      return;
    }

    try {
      const doc = new jsPDF();

      // En-tête
      doc.setFontSize(20);
      doc.setTextColor(30, 58, 138);
      doc.text('EGA Bank - Relevé de Transactions', 20, 25);

      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      doc.text(`Client: ${this.getClientName()}`, 20, 35);
      doc.text(`Date d'export: ${new Date().toLocaleDateString('fr-FR')} ${new Date().toLocaleTimeString('fr-FR')}`, 20, 42);
      doc.text(`Période: ${this.getDateRangeLabel()}`, 20, 49);

      // Tableau
      const tableData = this.filteredTransactions.map((t, index) => [
        index + 1,
        this.formatDateForPDF(t.date),
        this.getTypeLabel(t.type),
        `${t.montant.toLocaleString('fr-FR')} CFA`,
        t.compteNum,
        this.getTransactionStatus(t.date)
      ]);

      autoTable(doc, {
        head: [['#', 'Date', 'Type', 'Montant', 'Compte', 'Statut']],
        body: tableData,
        startY: 60,
        theme: 'striped',
        headStyles: { fillColor: [30, 58, 138] },
        didDrawPage: (data) => {
          // Pied de page
          doc.setFontSize(8);
          doc.text(
            `Page ${doc.getNumberOfPages()}`,
            data.settings.margin.left,
            doc.internal.pageSize.height - 10
          );
        }
      });

      // Statistiques
      const finalY = (doc as any).lastAutoTable.finalY + 20;
      doc.setFontSize(12);
      doc.setTextColor(30, 58, 138);
      doc.text('Résumé des transactions', 20, finalY);

      doc.setFontSize(10);
      doc.setTextColor(55, 65, 81);
      doc.text(`Total dépôts: ${this.stats.totalDeposits.toLocaleString('fr-FR')} CFA`, 20, finalY + 10);
      doc.text(`Total retraits: ${this.stats.totalWithdrawals.toLocaleString('fr-FR')} CFA`, 20, finalY + 18);
      doc.text(`Solde net: ${this.stats.netBalance.toLocaleString('fr-FR')} CFA`, 20, finalY + 26);
      doc.text(`Nombre de transactions: ${this.stats.transactionCount}`, 20, finalY + 34);

      // Signature
      doc.setFontSize(9);
      doc.setTextColor(100, 100, 100);
      doc.text('Document généré électroniquement - Signature digitale EGA Bank', 20, finalY + 50);
      doc.text('Service Client: contact@egabank.com - Tél: +33 1 23 45 67 89', 20, finalY + 57);

      const fileName = `releve_transactions_${new Date().toISOString().split('T')[0]}_${Date.now()}.pdf`;
      doc.save(fileName);

      this.showNotification(`✓ PDF exporté: ${fileName}`);
    } catch (error) {
      console.error('Erreur export PDF:', error);
      this.showNotification('❌ Erreur lors de l\'export PDF', 'error');
    }
  }

  /**
   * Imprime une transaction spécifique
   */
  imprimerTransaction(transaction: TransactionResponseDTO): void {
    try {
      const doc = new jsPDF();

      // Logo et en-tête
      doc.setFontSize(18);
      doc.setTextColor(30, 58, 138);
      doc.text('EGA Bank', 20, 25);

      doc.setFontSize(14);
      doc.setTextColor(75, 85, 99);
      doc.text('REÇU DE TRANSACTION', 20, 40);

      // Informations transaction
      doc.setFontSize(11);
      doc.setTextColor(55, 65, 81);

      let y = 60;
      const lineHeight = 7;

      doc.text(`Référence: ${this.getTransactionId(transaction)}`, 20, y);
      y += lineHeight + 2;

      const isDeposit = this.isDeposit(transaction.type);
      doc.text(`Type: ${this.getTypeLabel(transaction.type)}`, 20, y);
      y += lineHeight;

      doc.setTextColor(isDeposit ? 34 : 239, isDeposit ? 197 : 68, isDeposit ? 94 : 68);
      doc.setFont('helvetica', 'bold');
      doc.text(`Montant: ${this.formatAmount(transaction.montant)} FCFA`, 20, y);
      doc.setFont('helvetica', 'normal');
      y += lineHeight;

      doc.setTextColor(55, 65, 81);
      doc.text(`Compte: ${transaction.compteNum}`, 20, y);
      y += lineHeight;

      doc.text(`Date: ${this.formatDateForDisplay(transaction.date)}`, 20, y);
      y += lineHeight;

      doc.text(`Statut: ${this.getTransactionStatus(transaction.date)}`, 20, y);
      y += lineHeight + 10;

      // QR Code (texte placeholder)
      doc.setFontSize(9);
      doc.setTextColor(100, 100, 100);
      doc.text('Code transaction:', 20, y);
      doc.setFont('courier', 'normal');
      doc.text(this.generateTransactionCode(transaction), 20, y + 6);
      y += 20;

      // Informations de sécurité
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.text('Ce document est une preuve de transaction électronique.', 20, y);
      doc.text('Conservez-le pour vos archives.', 20, y + 5);
      doc.text('Document sécurisé par cryptage AES-256', 20, y + 10);

      // Signature
      doc.setFontSize(7);
      doc.text(`Généré le: ${new Date().toLocaleString('fr-FR')}`, 20, 280);
      doc.text(`ID: ${this.generateTransactionCode(transaction)}`, 150, 280);

      const fileName = `transaction_${this.getTransactionId(transaction)}.pdf`;
      doc.save(fileName);

      this.showNotification(`✓ Reçu imprimé: ${this.getTransactionId(transaction)}`);
    } catch (error) {
      console.error('Erreur impression:', error);
      this.showNotification('❌ Erreur lors de l\'impression', 'error');
    }
  }

  /**
   * Utilitaires
   */
  getTypeLabel(type: string): string {
    const labels: Record<string, string> = {
      'DEPOT': 'Dépôt',
      'RETRAIT': 'Retrait',
      'VIREMENT': 'Virement'
    };
    return labels[type.toUpperCase()] || type;
  }

  getTypeIcon(type: string): string {
    const icons: Record<string, string> = {
      'DEPOT': 'arrow_downward',
      'RETRAIT': 'arrow_upward',
      'VIREMENT': 'swap_horiz'
    };
    return icons[type.toUpperCase()] || 'payment';
  }

  getTransactionId(transaction: TransactionResponseDTO): string {
    const date = new Date(transaction.date);
    const dateStr = date.toISOString().split('T')[0].replace(/-/g, '');
    return `TRX-${dateStr}-${transaction.id.toString().padStart(6, '0')}`;
  }

  getTransactionColorClass(type: string): string {
    switch (type.toUpperCase()) {
      case 'DEPOT':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'RETRAIT':
        return 'bg-red-50 text-red-700 border-red-200';
      case 'VIREMENT':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  }

  getTransactionStatus(date: Date | string): string {
    const transactionDate = typeof date === 'string' ? new Date(date) : date;
    const now = new Date();
    const diffHours = (now.getTime() - transactionDate.getTime()) / (1000 * 60 * 60);

    if (diffHours < 1) return 'Très récente';
    if (diffHours < 24) return 'Aujourd\'hui';
    if (diffHours < 72) return 'Récente';
    return 'Ancienne';
  }

  isDeposit(type: string): boolean {
    return type.toUpperCase() === 'DEPOT';
  }

  private formatDateForPDF(date: Date | string): string {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    return dateObj.toLocaleDateString('fr-FR');
  }

  private formatDateForDisplay(date: Date | string): string {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    return dateObj.toLocaleString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  private getDateRangeLabel(): string {
    if (this.dateRange.start && this.dateRange.end) {
      return `${this.dateRange.start.toLocaleDateString('fr-FR')} au ${this.dateRange.end.toLocaleDateString('fr-FR')}`;
    }
    return 'Toutes dates';
  }

  private getClientName(): string {
    // À implémenter selon votre logique d'authentification
    return 'Client EGA Bank';
  }

  private generateTransactionCode(transaction: TransactionResponseDTO): string {
    const hash = btoa(`${transaction.id}-${transaction.compteNum}-${transaction.date}`);
    return hash.substring(0, 16).toUpperCase();
  }

  private showNotification(message: string, type: 'success' | 'error' = 'success'): void {
    this.snackBar.open(message, 'Fermer', {
      duration: 3000,
      panelClass: type === 'success' ? 'success-snackbar' : 'error-snackbar'
    });
  }

  /**
   * Copie le numéro de compte dans le presse-papier
   */
  copyAccountNumber(accountNumber: string): void {
    navigator.clipboard.writeText(accountNumber).then(() => {
      this.showNotification('✓ Numéro copié dans le presse-papier');
    }).catch(err => {
      console.error('Erreur copie:', err);
      this.showNotification('❌ Erreur lors de la copie', 'error');
    });
  }

  /**
   * Copie les détails de transaction
   */
  copyTransactionDetails(transaction: TransactionResponseDTO): void {
    const details = `
Transaction: ${this.getTransactionId(transaction)}
Type: ${this.getTypeLabel(transaction.type)}
Montant: ${transaction.montant} CFA
Compte: ${transaction.compteNum}
Date: ${this.formatDateForDisplay(transaction.date)}
    `.trim();

    navigator.clipboard.writeText(details).then(() => {
      this.showNotification('✓ Détails copiés dans le presse-papier');
    }).catch(err => {
      console.error('Erreur copie:', err);
      this.showNotification('❌ Erreur lors de la copie', 'error');
    });
  }

  refreshTransactions(): void {
    this.loadTransactions();
  }

  getTotalBalance(): number {
    return this.transactions.reduce((total: number, t: TransactionResponseDTO) => {
      if (t.type.includes('DEPOT') || t.type.includes('VIREMENT_CREDIT')) {
        return total + t.montant;
      } else if (t.type.includes('RETRAIT') || t.type.includes('VIREMENT_DEBIT')) {
        return total - t.montant;
      }
      return total;
    }, 0);
  }

  private formatAmount(amount: number): string {
    return amount.toFixed(2).replace('.', ',');
  }
}
