import { apiRequest } from '../../../lib/api-client';
import type { CampusCompanyItem } from '../types/campus.types';

export async function fetchCampusCompaniesApi(
  status = '',
  search = ''
): Promise<CampusCompanyItem[]> {
  const params = new URLSearchParams();
  if (status) params.set('status', status);
  if (search.trim()) params.set('search', search.trim());
  const res = await apiRequest<{
    success: boolean;
    data: { items: CampusCompanyItem[] };
  }>(`/api/campus/companies?${params.toString()}`);
  return res.data.items;
}
