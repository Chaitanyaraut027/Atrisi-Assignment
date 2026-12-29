import { useQuery } from '@tanstack/react-query';
import { fetchCampusCompaniesApi } from '../services/campus.service';

export function useCampusCompanies(status: string, search: string) {
  return useQuery({
    queryKey: ['campus-companies', status, search],
    queryFn: () => fetchCampusCompaniesApi(status, search),
  });
}
