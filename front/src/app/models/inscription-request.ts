

export interface InscriptionRequest {
  nom: string;
  prenom: string;
  dateNais: string;      // ISO yyyy-MM-dd
  sexe: string;
  adresse: string;
  tel: string;
  courriel: string;
  nationalite: string;
  password: string;
}
