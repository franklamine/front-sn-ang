import { UserSummary } from './userModele';


export interface CommentModele {
  id: number;
  publicationId: number;
  message: string;
  author: UserSummary;
  createdAt: string;
}

