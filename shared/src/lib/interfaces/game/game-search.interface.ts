import { IPagination } from '../pagination.interface';

export interface IGameSearch extends IPagination {
  search?: string;
}
