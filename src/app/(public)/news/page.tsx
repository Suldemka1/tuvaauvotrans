import { publicService } from '@/services/publicService';
import { NewsList } from '@/components/public/NewsList';
import styles from './page.module.css';

export const dynamic = 'force-dynamic';

export default async function NewsPage() {
  const news = await publicService.getNews();
  
  console.log('[NewsPage] Loaded news:', news.length);

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>Новости</h1>
        <p className={styles.description}>
          Актуальные новости и события ООО «Туваавтотранс»
        </p>
      </div>
      <NewsList news={news} />
    </div>
  );
}
