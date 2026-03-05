'use client';

import { useCallback, useEffect, useState } from 'react';
import type { LocalEntityKey, LocalStoreData } from '@/lib/localAdminStore';
import { createEntity, deleteEntity, getEntities, getEntityById, updateEntity } from '@/lib/localAdminStore';

export const useLocalAdminEntity = <K extends LocalEntityKey>(key: K) => {
  const [items, setItems] = useState<LocalStoreData[K]>([] as LocalStoreData[K]);
  const [isLoading, setIsLoading] = useState(true);

  const refresh = useCallback(() => {
    setItems(getEntities(key));
  }, [key]);

  useEffect(() => {
    refresh();
    setIsLoading(false);
  }, [refresh]);

  const createItem = useCallback(
    (data: Omit<LocalStoreData[K][number], 'id' | 'createdAt' | 'updatedAt'>) => {
      const entity = createEntity(key, data);
      refresh();
      return entity;
    },
    [key, refresh]
  );

  const updateItem = useCallback(
    (id: string, data: Partial<Omit<LocalStoreData[K][number], 'id' | 'createdAt' | 'updatedAt'>>) => {
      const entity = updateEntity(key, id, data);
      refresh();
      return entity;
    },
    [key, refresh]
  );

  const removeItem = useCallback(
    (id: string) => {
      deleteEntity(key, id);
      refresh();
    },
    [key, refresh]
  );

  const getItem = useCallback(
    (id: string) => getEntityById(key, id),
    [key]
  );

  return {
    items,
    isLoading,
    refresh,
    createItem,
    updateItem,
    removeItem,
    getItem,
  };
};
