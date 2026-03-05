'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { message, Spin } from 'antd';
import LocalNewsForm, { LocalNewsFormValues } from '../LocalNewsForm';
import { useLocalAdminEntity } from '@/shared/hooks/useLocalAdminEntity';
import type { LocalNews } from '@/lib/localAdminStore';

const EditNewsPage = () => {
  const router = useRouter();
  const params = useParams();
  const id = String(params?.id || '');
  const { getItem, updateItem } = useLocalAdminEntity('news');
  const [initialNews, setInitialNews] = useState<LocalNews | null>(null);

  useEffect(() => {
    const item = getItem(id);
    if (!item) {
      message.error('Новость не найдена');
      router.push('/admin/news');
      return;
    }
    setInitialNews(item);
  }, [getItem, id, router]);

  if (!initialNews) {
    return (
      <div className="flex items-center justify-center py-16">
        <Spin size="large" />
      </div>
    );
  }

  const handleSubmit = (values: LocalNewsFormValues) => {
    updateItem(id, {
      ...values,
      tags: values.tags || [],
    });
    message.success('Новость обновлена');
    router.push('/admin/news');
  };

  return (
    <LocalNewsForm
      title="Редактировать новость"
      subtitle="Обновите информацию о новости"
      initialValues={initialNews}
      onSubmit={handleSubmit}
      onCancel={() => router.push('/admin/news')}
    />
  );
};

export default EditNewsPage;
