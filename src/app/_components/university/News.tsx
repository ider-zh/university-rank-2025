
import { useTranslations } from 'next-intl';
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card';
import { formatRelativeTime } from '~/lib/utils';
import type { NewsArticle } from '~/types/university';

interface Props {
  news: NewsArticle[];
}

const News: React.FC<Props> = ({ news }) => {
  const t = useTranslations();
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>{t('latest-news')}</CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
          {news.map((item, index) => (
            <li key={index}>
              <a href={item.link} className="font-semibold hover:underline text-[14px]"
                target="_blank" rel="noopener noreferrer">
                {item.title}
              </a>
              <p className="text-sm text-muted-foreground">{item.publisher} &middot; {formatRelativeTime(new Date(item.date))}</p>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
};

export default News;
