'use client';

import { useRouter } from 'next/navigation';
import { message } from 'antd';
import LocalArticleForm, { LocalArticleFormValues } from '../LocalArticleForm';
import { useLocalAdminEntity } from '@/shared/hooks/useLocalAdminEntity';

const CreateArticlePage = () => {
  const router = useRouter();
  const { createItem } = useLocalAdminEntity('articles');

  const handleSubmit = (values: LocalArticleFormValues) => {
    createItem(values);
    message.success('Статья добавлена');
    router.push('/admin/articles');
  };

  return (
    <LocalArticleForm
      title="Добавить статью"
      subtitle="Заполните информацию о новой статье"
      initialValues={{
        title: '',
        summary: '',
        content: '',
        author: 'Редакция',
        publishDate: new Date().toISOString(),
      }}
      onSubmit={handleSubmit}
      onCancel={() => router.push('/admin/articles')}
    />
  );
};

export default CreateArticlePage;
