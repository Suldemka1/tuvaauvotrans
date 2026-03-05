import { User as UserModel, UserModel as UserUtils } from '@/models';
import UsersClient from './UsersClient';
import { API_ENDPOINTS } from '@/config/api';
import httpClient from '@/lib/httpClient';

async function fetchUsers(): Promise<UserModel[]> {
  try {
    const data = await httpClient.get(API_ENDPOINTS.USERS.LIST);
    const list = Array.isArray(data) ? data : (data?.data || []);
    return list.map(UserUtils.fromJson);
  } catch {
    return [];
  }
}

export default async function Page() {
  const items = await fetchUsers();
  return <UsersClient items={items} />;
}