import { Component, inject, OnInit, OnDestroy, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { DatePipe, DecimalPipe } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Subscription } from 'rxjs';
import { TransactionService, ReleveBancaireDTO } from '../../services/transaction/transaction-service';
import { CompteService } from '../../services/compte-service/compte-service';
import { CompteResponseDTO } from '../../dto/CompteResponseDTO';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

@Component({
  selector: 'app-releve-component',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    DatePipe,
    DecimalPipe,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSelectModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './releve-component.html',
  styleUrls: ['./releve-component.css']
})
export class ReleveComponent implements OnInit, OnDestroy {
  // Injections
  route = inject(ActivatedRoute);
  router = inject(Router);
  fb = inject(FormBuilder);
  transactionService = inject(TransactionService);
  compteService = inject(CompteService);
  snackBar = inject(MatSnackBar);

  // États
  isLoading = signal(false);
  comptes = signal<CompteResponseDTO[]>([]);
  releve = signal<ReleveBancaireDTO | null>(null);
  selectedCompte = signal<string>('');

  // Formulaire
  releveForm = this.fb.group({
    compteNum: ['', Validators.required],
    dateDebut: ['', Validators.required],
    dateFin: ['', Validators.required]
  });

  // Subscriptions
  private subscriptions = new Subscription();

  ngOnInit(): void {
    this.loadComptes();

    // Pré-remplir avec le numéro de compte si fourni dans l'URL
    this.subscriptions.add(
      this.route.params.subscribe(params => {
        if (params['numCompte']) {
          this.releveForm.patchValue({ compteNum: params['numCompte'] });
          this.selectedCompte.set(params['numCompte']);
        }
      })
    );

    // Définir les dates par défaut (dernier mois)
    const today = new Date();
    const lastMonth = new Date(today.getFullYear(), today.getMonth() - 1, today.getDate());
    this.releveForm.patchValue({
      dateDebut: this.formatDateForInput(lastMonth),
      dateFin: this.formatDateForInput(today)
    });
  }

  /**
   * Charge la liste des comptes
   */
  loadComptes(): void {
    this.subscriptions.add(
      this.compteService.getMesComptes().subscribe({
        next: (comptes) => {
          this.comptes.set(comptes);
        },
        error: (err) => {
          console.error('Erreur lors du chargement des comptes:', err);
          this.showError('Erreur lors du chargement des comptes');
        }
      })
    );
  }

  /**
   * Génère le relevé bancaire
   */
  genererReleve(): void {
    if (this.releveForm.invalid) {
      this.releveForm.markAllAsTouched();
      return;
    }

    this.isLoading.set(true);
    const { compteNum, dateDebut, dateFin } = this.releveForm.value;

    this.subscriptions.add(
      this.transactionService.genererReleve(compteNum!, dateDebut!, dateFin!).subscribe({
        next: (releve) => {
          this.releve.set(releve);
          this.isLoading.set(false);
          this.showSuccess('Relevé généré avec succès');
        },
        error: (err) => {
          console.error('Erreur lors de la génération du relevé:', err);
          this.showError(err.error?.message || 'Erreur lors de la génération du relevé');
          this.isLoading.set(false);
        }
      })
    );
  }

  /**
   * Télécharge le relevé en format texte
   */
  telechargerTexte(): void {
    if (!this.releveForm.valid) return;

    const { compteNum, dateDebut, dateFin } = this.releveForm.value;

    this.subscriptions.add(
      this.transactionService.telechargerReleve(compteNum!, dateDebut!, dateFin!).subscribe({
        next: (texte) => {
          const blob = new Blob([texte], { type: 'text/plain;charset=utf-8' });
          const url = window.URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `releve_${compteNum}_${dateDebut}_${dateFin}.txt`;
          a.click();
          window.URL.revokeObjectURL(url);
          this.showSuccess('Relevé téléchargé');
        },
        error: (err) => {
          console.error('Erreur lors du téléchargement:', err);
          this.showError('Erreur lors du téléchargement');
        }
      })
    );
  }

  /**
   * Génère et télécharge le relevé en PDF
   */
  telechargerPDF(): void {
    const releveData = this.releve();
    if (!releveData) {
      this.showError('Veuillez d\'abord générer le relevé');
      return;
    }

    // Trouver le compte sélectionné
    const compte = this.comptes().find(c => c.num === releveData.numeroCompte);
    if (!compte) {
      this.showError('Informations du compte non trouvées');
      return;
    }

    try {
      const doc = new jsPDF();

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

          this.generatePDF(doc, releveData, compte, logoData);
        } catch (imgError) {
          console.error('Erreur avec le logo:', imgError);
          this.generatePDF(doc, releveData, compte, null);
        }
      };

      logoImg.onerror = () => {
        console.warn('Logo non chargé, génération sans logo');
        this.generatePDF(doc, releveData, compte, null);
      };
    } catch (error: any) {
      console.error('Erreur lors de la génération du PDF:', error);
      this.showError('Erreur lors de la génération du PDF');
    }
  }

  private generatePDF(doc: jsPDF, releveData: ReleveBancaireDTO, compte: CompteResponseDTO, logoData: string | null): void {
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
    doc.text(`Période: Du ${this.formatDate(releveData.dateDebut)} au ${this.formatDate(releveData.dateFin)}`, 105, 55, { align: 'center' });

    // Informations client
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text('INFORMATIONS CLIENT', 20, 75);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text(`Nom: ${releveData.nomClient}`, 20, 85);
    doc.text(`Code client: ${releveData.codeClient}`, 20, 92);

    // Informations compte
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text('INFORMATIONS COMPTE', 110, 75);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text(`Numéro de compte: ${releveData.numeroCompte}`, 110, 85);
    doc.text(`Type: ${releveData.typeCompte === 'EPARGNE' ? 'Épargne' : 'Courant'}`, 110, 92);
    doc.text(`Solde actuel: ${this.formatAmount(releveData.soldeActuel)} FCFA`, 110, 99);

    // Résumé financier
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text('RÉSUMÉ FINANCIER', 20, 115);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text(`Nombre total d'opérations: ${releveData.transactions?.length || 0}`, 20, 125);
    doc.text(`Total crédits: ${this.formatAmount(releveData.totalCredits)} FCFA`, 20, 132);
    doc.text(`Total débits: ${this.formatAmount(releveData.totalDebits)} FCFA`, 20, 139);
    doc.text(`Solde final: ${this.formatAmount(releveData.soldeActuel)} FCFA`, 20, 146);

    // Tableau des transactions
    if (releveData.transactions && releveData.transactions.length > 0) {
      let runningBalance = (releveData.soldeActuel || 0) - (releveData.totalCredits || 0) + (releveData.totalDebits || 0);

      const tableData = releveData.transactions.map(tx => {
        const isDebit = tx.type.includes('RETRAIT') || tx.type.includes('DEBIT');
        const debit = isDebit ? this.formatAmount(tx.montant) : '';
        const credit = !isDebit ? this.formatAmount(tx.montant) : '';
        if (isDebit) {
          runningBalance -= tx.montant;
        } else {
          runningBalance += tx.montant;
        }
        return [
          this.formatDate(tx.date),
          tx.type.replace('_', ' '),
          debit,
          credit,
          this.formatAmount(runningBalance)
        ];
      });

      autoTable(doc, {
        head: [['Date', 'Libellé', 'Débit', 'Crédit', 'Solde']],
        body: tableData,
        startY: 160,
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
          1: { cellWidth: 50 },
          2: { cellWidth: 25 },
          3: { cellWidth: 25 },
          4: { cellWidth: 30 },
        },
      });
    }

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

    // Téléchargement
    const fileName = `releve_${releveData.numeroCompte}_${releveData.dateDebut}_${releveData.dateFin}.pdf`;
    doc.save(fileName);
    this.showSuccess('PDF téléchargé');
  }

  /**
   * Formate une date pour l'input
   */
  private formatDateForInput(date: Date): string {
    return date.toISOString().split('T')[0];
  }

  /**
   * Formate une date pour l'affichage
   */
  private formatDate(date: string | Date): string {
    const d = typeof date === 'string' ? new Date(date) : date;
    return d.toLocaleDateString('fr-FR');
  }

  /**
   * Formate une date/heure pour l'affichage
   */
  private formatDateTime(date: string | Date): string {
    const d = typeof date === 'string' ? new Date(date) : date;
    return d.toLocaleString('fr-FR');
  }

  /**
   * Retourne au composant précédent
   */
  retour(): void {
    this.router.navigate(['/comptes']);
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

  private formatAmount(amount: number | undefined): string {
    if (amount === undefined || amount === null) return '0.00';
    return amount.toFixed(2).replace('.', ',');
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }
}
