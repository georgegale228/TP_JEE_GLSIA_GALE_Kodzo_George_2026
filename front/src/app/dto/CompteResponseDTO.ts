


export interface CompteResponseDTO {
  id: number;
  num: string;
  type: 'COURANT' | 'EPARGNE';
  dateCreation: string;
  solde: number;
  actif: boolean;
}
