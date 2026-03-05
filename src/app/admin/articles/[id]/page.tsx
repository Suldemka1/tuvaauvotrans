'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { message, Spin } from 'antd';
import LocalArticleForm, { LocalArticleFormValues } from '../LocalArticleForm';
import { useLocalAdminEntity } from '@/shared/hooks/useLocalAdminEntity';
import type { LocalArticle } from '@/lib/localAdminStore';

const EditArticlePage = () => {
  const router = useRouter();
  const params = useParams();
  const id = String(params?.id || '');
  const { getItem, updateItem } = useLocalAdminEntity('articles');
  const [initialArticle, setInitialArticle] = useState<LocalArticle | null>(null);

  useEffect(() => {
    const item = getItem(id);
    if (!item) {
      message.error('Статья не найдена');
      router.push('/admin/articles');
      return;
    }
    setInitialArticle(item);
  }, [getItem, id, router]);

  if (!initialArticle) {
    return (
      <div className="flex items-center justify-center py-16">
        <Spin size="large" />
      </div>
    );
  }

  const handleSubmit = (values: LocalArticleFormValues) => {
    updateItem(id, values);
    message.success('Статья обновлена');
    router.push('/admin/articles');
  };

  return (
    <LocalArticleForm
      title="Редактировать статью"
      subtitle="Обновите информацию о статье"
      initialValues={initialArticle}
      onSubmit={handleSubmit}
      onCancel={() => router.push('/admin/articles')}
    />
  );
};

export default EditArticlePage;
