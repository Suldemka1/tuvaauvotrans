import { notFound } from 'next/navigation';
import Image from 'next/image';
import { Breadcrumbs } from '@/shared';
import { publicService } from '@/services/publicService';
import { NewsItemModel } from '@/models';
import { Tag } from 'antd';
import { normalizeImageUrl, NEWS_PLACEHOLDER } from '@/utils/imageUtils';
import styles from './page.module.css';

export const dynamic = 'force-dynamic';

type PageParams = { id?: string };
type PageProps = {
  params?: Promise<PageParams>;
};

const PAGE_BREADCRUMBS = () => (
  <Breadcrumbs
    items={[
      { href: '/', label: 'Главная' },
      { href: '/news', label: 'Новости' },
    ]}
  />
);

export default async function NewsDetailsPage({ params }: PageProps) {
  const resolvedParams = params ? await params : undefined;
  const newsId = resolvedParams?.id;

  if (!newsId) {
    notFound();
  }

  let news = await publicService.getNewsById(newsId);

  // fallback: ищем в общем списке, если прямой запрос вернул null
  if (!news) {
    const all = await publicService.getNews();
    news = all.find((item) => item.id === newsId) || null;
  }

  if (!news) {
    notFound();
  }

  const htmlContent = (news.content || news.summary || '')
    ? (news.content?.trim().includes('<')
        ? news.content
        : (news.content || news.summary || '').replace(/\n/g, '<br />'))
    : '';

  const coverLink = typeof news.cover === 'string' ? news.cover : news.cover?.link;
  const coverUrl = coverLink ? normalizeImageUrl(coverLink) : null;

  return (
    <div className={styles.container}>
      <PAGE_BREADCRUMBS />

      <article className={styles.article}>
        {coverUrl && (
          <div className={styles.coverImage}>
            <Image
              src={coverUrl}
              alt={news.title}
              width={1200}
              height={600}
              className={styles.image}
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 100vw, 1200px"
              unoptimized
              priority
            />
          </div>
        )}

        <h1 className={styles.title}>{news.title}</h1>

        <div
          className={styles.content}
          dangerouslySetInnerHTML={{ __html: htmlContent || '<p>Контент отсутствует</p>' }}
        />

        {news && news.tags && news.tags?.length > 0 && (
          <div className={styles.tags}>
            {news.tags.map((tag) => (
              <Tag key={tag} color="purple">
                {tag}
              </Tag>
            ))}
          </div>
        )}

        <div className={styles.meta}>
          <span>{NewsItemModel.getFormattedDate(news)}</span>
          <span>{news.author}</span>
        </div>
      </article>
    </div>
  );
}
