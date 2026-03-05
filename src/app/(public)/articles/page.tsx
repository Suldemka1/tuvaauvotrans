import Link from 'next/link';
import styles from '../simple-page.module.css';
import { mockArticles } from '@/data/articles';

export const dynamic = 'force-dynamic';

export default function ArticlesPage() {
  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Статьи</h1>
      <p className={styles.subtitle}>
        Раздел с материалами о пассажирских перевозках и сервисе компании.
      </p>

      {mockArticles.map((article) => (
        <Link
          key={article.id}
          href={`/articles/${article.id}`}
          className={styles.cardLink}
        >
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>{article.title}</h2>
            <p className={styles.text}>{article.summary}</p>
          </section>
        </Link>
      ))}
    </div>
  );
}
