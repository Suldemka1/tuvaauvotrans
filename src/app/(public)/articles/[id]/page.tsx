import { notFound } from 'next/navigation';
import { mockArticles } from '@/data/articles';
import styles from '../../simple-page.module.css';

export const dynamic = 'force-dynamic';

type PageParams = { id?: string };

type PageProps = {
  params?: Promise<PageParams>;
};

export default async function ArticleDetailsPage({ params }: PageProps) {
  const resolvedParams = params ? await params : undefined;
  const articleId = resolvedParams?.id;

  if (!articleId) {
    notFound();
  }

  const article = mockArticles.find((item) => item.id === articleId);

  if (!article) {
    notFound();
  }

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>{article.title}</h1>
      <p className={styles.subtitle}>{article.summary}</p>

      <section className={styles.section}>
        <p className={styles.text}>{article.content}</p>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Детали публикации</h2>
        <p className={styles.text}>Автор: {article.author}</p>
        <p className={styles.text}>Дата: {new Date(article.publishDate).toLocaleDateString('ru-RU')}</p>
      </section>
    </div>
  );
}
