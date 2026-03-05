import { create } from 'zustand';
import { Product, ProductModel, ProductCategory } from '@/models';
import { BaseHttpClient } from './baseStore';
import { API_CONFIG, API_ENDPOINTS } from '@/config/api';

export interface ProductCreateInput {
  category: ProductCategory;
  name: string;
  description: string;
  price: number;
  availability?: boolean;
  isActive?: boolean;
  audioGuideId?: string;
}

export interface ProductStore {
  items: Product[];
  selectedItem: Product | null;
  isLoading: boolean;
  error: string | null;
  setItems: (items: Product[]) => void;
  addItem: (item: Product) => void;
  updateItem: (id: string, item: Product) => void;
  removeItem: (id: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setSelectedItem: (item: Product | null) => void;
  searchQuery: string;
  filteredItems: Product[];
  categoryFilter: ProductCategory | null;
  fetchAll: (page?: number, limit?: number, category?: ProductCategory) => Promise<Product[]>;
  fetchById: (id: string) => Promise<Product>;
  create: (data: ProductCreateInput) => Promise<Product>;
  update: (id: string, data: Partial<ProductCreateInput>) => Promise<Product>;
  delete: (id: string) => Promise<void>;
  setSearchQuery: (query: string) => void;
  setCategoryFilter: (category: ProductCategory | null) => void;
  getByCategory: (category: ProductCategory) => Product[];
  getAvailable: () => Product[];
}

export const useProductStore = create<ProductStore>((set, get) => ({
  items: [],
  selectedItem: null,
  isLoading: false,
  error: null,
  searchQuery: '',
  filteredItems: [],
  categoryFilter: null,

  setItems: (items) => set({ items }),
  addItem: (item) => set((state) => ({ items: [item, ...state.items] })),
  updateItem: (id, item) => set((state) => ({
    items: state.items.map((it) => (it.id === id ? item : it)),
    selectedItem: state.selectedItem?.id === id ? item : state.selectedItem,
  })),
  removeItem: (id) => set((state) => ({
    items: state.items.filter((it) => it.id !== id),
    selectedItem: state.selectedItem?.id === id ? null : state.selectedItem,
  })),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  setSelectedItem: (item) => set({ selectedItem: item }),

  setSearchQuery: (query: string) => {
    set({ searchQuery: query });
    const { items, categoryFilter } = get();
    let filtered = items.filter(
      (item) =>
        item.name.toLowerCase().includes(query.toLowerCase()) ||
        item.description.toLowerCase().includes(query.toLowerCase())
    );
    if (categoryFilter) {
      filtered = filtered.filter((item) => item.category === categoryFilter);
    }
    set({ filteredItems: filtered });
  },

  setCategoryFilter: (category: ProductCategory | null) => {
    set({ categoryFilter: category });
    const { items, searchQuery } = get();
    let filtered = items;
    if (searchQuery) {
      filtered = filtered.filter(
        (item) =>
          item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    if (category) {
      filtered = filtered.filter((item) => item.category === category);
    }
    set({ filteredItems: filtered });
  },

  getByCategory: (category: ProductCategory) => {
    const { items } = get();
    return items.filter((item) => item.category === category);
  },

  getAvailable: () => {
    const { items } = get();
    return items.filter((item) => item.availability && item.isPopular);
  },

  fetchAll: async (page = 1, limit = 10, category?: ProductCategory) => {
    try {
      set({ isLoading: true, error: null });
      const httpClient = new BaseHttpClient();
      const params: Record<string, any> = { page, limit };
      if (category) {
        params.category = category;
      }
      const response = await httpClient.get<{ data: Product[] }>(
        API_ENDPOINTS.ADMIN.PRODUCTS.LIST,
        params
      );
      const products = ProductModel.fromList(response.data || []);
      set({ items: products });
      return products;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Ошибка загрузки продуктов';
      set({ error: errorMessage });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  fetchById: async (id: string) => {
    try {
      set({ isLoading: true, error: null });
      const httpClient = new BaseHttpClient();
      const response = await httpClient.get<Product>(
        `${API_ENDPOINTS.ADMIN.PRODUCTS.LIST}/${id}`
      );
      const product = ProductModel.fromJson(response);
      set({ selectedItem: product });
      return product;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Ошибка загрузки продукта';
      set({ error: errorMessage });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  create: async (data: ProductCreateInput) => {
    try {
      set({ isLoading: true, error: null });
      const httpClient = new BaseHttpClient();
      const response = await httpClient.post<Product>(
        API_ENDPOINTS.ADMIN.PRODUCTS.CREATE,
        data
      );
      const product = ProductModel.fromJson(response);
      get().addItem(product);
      return product;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Ошибка создания продукта';
      set({ error: errorMessage });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  update: async (id: string, data: Partial<ProductCreateInput>) => {
    try {
      set({ isLoading: true, error: null });
      const httpClient = new BaseHttpClient();
      const response = await httpClient.put<Product>(
        API_ENDPOINTS.ADMIN.PRODUCTS.UPDATE(id),
        data
      );
      const product = ProductModel.fromJson(response);
      get().updateItem(id, product);
      return product;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Ошибка обновления продукта';
      set({ error: errorMessage });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  delete: async (id: string) => {
    try {
      set({ isLoading: true, error: null });
      const httpClient = new BaseHttpClient();
      await httpClient.delete(API_ENDPOINTS.ADMIN.PRODUCTS.DELETE(id));
      get().removeItem(id);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Ошибка удаления продукта';
      set({ error: errorMessage });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },
}));

export const useProductApi = () => {
  const store = useProductStore();

  return {
    items: store.items,
    selectedItem: store.selectedItem,
    isLoading: store.isLoading,
    error: store.error,
    searchQuery: store.searchQuery,
    filteredItems: store.filteredItems,
    categoryFilter: store.categoryFilter,
    setItems: store.setItems,
    setSelectedItem: store.setSelectedItem,
    setSearchQuery: store.setSearchQuery,
    setCategoryFilter: store.setCategoryFilter,
    fetchAll: store.fetchAll,
    fetchById: store.fetchById,
    create: store.create,
    update: store.update,
    delete: store.delete,
    getByCategory: store.getByCategory,
    getAvailable: store.getAvailable,
  };
};

