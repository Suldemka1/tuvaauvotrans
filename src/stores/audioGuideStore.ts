import { create } from 'zustand';
import { AudioGuide, AudioGuideModel } from '@/models';
import { BaseHttpClient } from './baseStore';
import { API_CONFIG, API_ENDPOINTS } from '@/config/api';

export interface AudioGuideCreateInput {
  name: string;
  description: string;
  price: number;
  language?: string;
  duration?: number;
  category?: string;
  targetAudience?: string;
  difficulty?: string;
  location?: string;
  coordinates?: string;
  workingHours?: string;
  availability?: boolean;
  isActive?: boolean;
}

export interface AudioGuideStore {
  items: AudioGuide[];
  selectedItem: AudioGuide | null;
  isLoading: boolean;
  error: string | null;
  setItems: (items: AudioGuide[]) => void;
  addItem: (item: AudioGuide) => void;
  updateItem: (id: string, item: AudioGuide) => void;
  removeItem: (id: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setSelectedItem: (item: AudioGuide | null) => void;
  searchQuery: string;
  filteredItems: AudioGuide[];
  fetchAll: (page?: number, limit?: number) => Promise<AudioGuide[]>;
  fetchById: (id: string) => Promise<AudioGuide>;
  create: (data: AudioGuideCreateInput) => Promise<AudioGuide>;
  update: (id: string, data: Partial<AudioGuideCreateInput>) => Promise<AudioGuide>;
  delete: (id: string) => Promise<void>;
  setSearchQuery: (query: string) => void;
}

export const useAudioGuideStore = create<AudioGuideStore>((set, get) => ({
  items: [],
  selectedItem: null,
  isLoading: false,
  error: null,
  searchQuery: '',
  filteredItems: [],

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
    const { items } = get();
    const filtered = items.filter(
      (item) =>
        item.name.toLowerCase().includes(query.toLowerCase()) ||
        item.description.toLowerCase().includes(query.toLowerCase()) ||
        (item.category && item.category.toLowerCase().includes(query.toLowerCase()))
    );
    set({ filteredItems: filtered });
  },

  fetchAll: async (page = 1, limit = 10) => {
    try {
      set({ isLoading: true, error: null });
      const httpClient = new BaseHttpClient();
      const response = await httpClient.get<{ data: AudioGuide[] }>(
        API_ENDPOINTS.ADMIN.AUDIO_GUIDES.LIST,
        { page, limit }
      );
      const audioGuides = AudioGuideModel.fromList(response.data || []);
      set({ items: audioGuides });
      return audioGuides;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Ошибка загрузки аудиогидов';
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
      const response = await httpClient.get<AudioGuide>(
        `${API_ENDPOINTS.ADMIN.AUDIO_GUIDES.LIST}/${id}`
      );
      const audioGuide = AudioGuideModel.fromJson(response);
      set({ selectedItem: audioGuide });
      return audioGuide;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Ошибка загрузки аудиогида';
      set({ error: errorMessage });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  create: async (data: AudioGuideCreateInput) => {
    try {
      set({ isLoading: true, error: null });
      const httpClient = new BaseHttpClient();
      const response = await httpClient.post<AudioGuide>(
        API_ENDPOINTS.ADMIN.AUDIO_GUIDES.CREATE,
        data
      );
      const audioGuide = AudioGuideModel.fromJson(response);
      get().addItem(audioGuide);
      return audioGuide;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Ошибка создания аудиогида';
      set({ error: errorMessage });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  update: async (id: string, data: Partial<AudioGuideCreateInput>) => {
    try {
      set({ isLoading: true, error: null });
      const httpClient = new BaseHttpClient();
      const response = await httpClient.put<AudioGuide>(
        API_ENDPOINTS.ADMIN.AUDIO_GUIDES.UPDATE(id),
        data
      );
      const audioGuide = AudioGuideModel.fromJson(response);
      get().updateItem(id, audioGuide);
      return audioGuide;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Ошибка обновления аудиогида';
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
      await httpClient.delete(API_ENDPOINTS.ADMIN.AUDIO_GUIDES.DELETE(id));
      get().removeItem(id);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Ошибка удаления аудиогида';
      set({ error: errorMessage });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },
}));

export const useAudioGuideApi = () => {
  const store = useAudioGuideStore();

  return {
    items: store.items,
    selectedItem: store.selectedItem,
    isLoading: store.isLoading,
    error: store.error,
    searchQuery: store.searchQuery,
    filteredItems: store.filteredItems,
    setItems: store.setItems,
    setSelectedItem: store.setSelectedItem,
    setSearchQuery: store.setSearchQuery,
    fetchAll: store.fetchAll,
    fetchById: store.fetchById,
    create: store.create,
    update: store.update,
    delete: store.delete,
  };
};

