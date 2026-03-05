import ProductsClient from './ProductsClient';
import { API_ENDPOINTS } from '@/config/api';
import httpClient from '@/lib/httpClient';
import { Product, ProductModel } from '@/models';

async function fetchProducts(): Promise<Product[]> {
  try {
    const data = await httpClient.get(API_ENDPOINTS.ADMIN.PRODUCTS.LIST);
    const list = Array.isArray(data) ? data : (data?.data || []);
    return ProductModel.fromList(list);
  } catch {
    return [];
  }
}

export default async function Page() {
  const items = await fetchProducts();
  return <ProductsClient items={items} />;
}

