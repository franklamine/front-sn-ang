import { UserSummary } from './userModele';


export interface AuthResponse {
  accessToken: string;
  currentUser: UserSummary;
}
