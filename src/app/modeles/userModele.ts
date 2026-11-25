export interface UserSummary {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  photoProfil?: string;
}

export interface UserProfile {
  id: number;
  nom: string;
  prenom: string;
  photoProfil?: string;
  photoCouverture?: string;
  bio?: string;
  publicationCount: number;
  followerCount: number;
  followingCount: number;
  receivedLikeCount: number;
  isProfileOwner: boolean;
  isFollowedByConnectedUser: boolean;
}

export interface UserRegister {
  nom: string;
  prenom: string;
  email: string;
  motDePasse: string;
  motDePasseConfirmation: string;
}

export interface UserLogin {
  email: string;
  motDePasse: string;
}

export interface UserPasswordReset {
  nouveauMotDePasse: string;
  confirmationMotDePasse: string;
  code: string;
}


