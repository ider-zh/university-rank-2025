import React from 'react';
import Link from "next/link";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "~/components/ui/table";
import { Avatar, AvatarFallback } from "~/components/ui/avatar";
import { Skeleton } from "~/components/ui/skeleton";
import type { UniversityRankQueryResult } from '~/types/university';
import { HoverCard, HoverCardTrigger } from "~/components/ui/hover-card";
import { AvatarImage } from '@radix-ui/react-avatar';
import { isoEnCountryCodes, isoZhCountryCodes } from '~/lib/geo';

import { useLocale, useTranslations } from 'next-intl';
import * as OpenCC from 'opencc-js';
import { Button } from '~/components/ui/button';

import { cn } from '~/lib/utils';
import { CheckCircle, PlusCircle } from 'lucide-react';
import { useCompare } from '~/app/context/CompareContext';
import { UniversityComparisonBar } from './Compare';

const converter = OpenCC.Converter({ from: 'hk', to: 'cn' });
const getRankDecoration = (rank: number) => {
  if (rank > 3) {
    return <div className="w-12 h-12 flex items-center justify-center font-medium text-lg">{rank}</div>;
  }

  const rankData: { [key: number]: { bg: string; text: string; } } = {
    1: { bg: 'bg-amber-400/90 dark:bg-amber-500/70', text: 'text-amber-900 dark:text-amber-100' }, // Gold
    2: { bg: 'bg-slate-300/90 dark:bg-slate-600/70', text: 'text-slate-800 dark:text-slate-100' }, // Silver
    3: { bg: 'bg-orange-400/90 dark:bg-orange-500/70', text: 'text-orange-900 dark:text-orange-100' }, // Bronze
  };

  const { bg, text }: any = rankData[rank];

  return (
    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${bg} shadow-sm`}>
      <span className={`font-bold text-2xl ${text}`}>
        {rank}
      </span>
    </div>
  );
};

interface RankingsTableProps {
  universities: UniversityRankQueryResult[];
  isLoading: boolean;
  startIndex: number;
}

export const RankingsTable: React.FC<RankingsTableProps> = ({
  universities,
  isLoading,
  startIndex,
}) => {
  const language = useLocale()
  const t = useTranslations("RankingTable");
  const { selectedUniversities, toggleUniversity } = useCompare();
  return (
    <div className="bg-card rounded-lg shadow-md overflow-hidden mb-6">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-16 text-center">{t('rank')}</TableHead>
            <TableHead>{t('university')}</TableHead>
            <TableHead>{t('region')}</TableHead>
            <TableHead className="text-right">{t('overall-score')}</TableHead>
            <TableHead className="w-10 text-right"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading
            ? Array.from({ length: 10 }).map((_, index) => (
              <TableRow key={`skeleton-${index}`}>
                <TableCell className="font-medium text-center">
                  <Skeleton className="h-8 w-12 mx-auto" />
                </TableCell>
                <TableCell className="font-medium">
                  <div className="flex items-center gap-4">
                    <Skeleton className="w-10 h-10 rounded-full" />
                    <div className="space-y-1">
                      <Skeleton className="h-4 w-[250px]" />
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Skeleton className="h-6 w-10" />
                    <Skeleton className="h-4 w-24" />
                  </div>
                </TableCell>
                <TableCell className="text-right">
                  <Skeleton className="h-8 w-20 ml-auto rounded-md" />
                </TableCell>
                <TableCell className="text-right">
                  <Skeleton className="h-4 w-20 ml-auto rounded-md" />
                </TableCell>
              </TableRow>
            ))
            : universities.length > 0 ? (
              universities.map((university, index) => {
                const rank = university.rank;

                const isSelected = selectedUniversities.some(u => u.id === university.id);
                const isSelectionDisabled = !isSelected && selectedUniversities.length >= 4;
                return (
                  <TableRow key={university.id} className="transition-colors hover:bg-muted/50 group">

                    <TableCell>
                      <div className="flex items-center justify-center">
                        {getRankDecoration(rank)}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-4 ">
                        <Avatar className="w-10 h-10 rounded-sm ">
                          <AvatarImage src={"https://seahz.knogen.com:10444/buckets/univ-rank" + university.logo + "?width=62"} alt={university.name} className="bg-transparent" />
                          <AvatarFallback>
                            {university.name.charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                        <HoverCard openDelay={200} closeDelay={100}>
                          <HoverCardTrigger asChild>
                            <Link href={`/university/${university.id}?rank=${university.rank}`} target="_blank" className="hover:underline font-semibold text-foreground/90">
                              {converter(university.name)}
                            </Link>
                          </HoverCardTrigger>
                        </HoverCard>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs bg-muted text-muted-foreground px-1.5 py-0.5 rounded">
                          {university.countryAlpha2 || '??'}
                        </span>
                        <span>{language === "zh" ? isoZhCountryCodes[university.countryAlpha2] : isoEnCountryCodes[university.countryAlpha2]}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="inline-block px-3 py-1 font-bold text-base bg-sky-100 text-sky-800 rounded-md dark:bg-sky-900/50 dark:text-sky-300">
                        {university.score?.toFixed(1) || '--'}
                      </div>
                    </TableCell>
                    <TableCell className="text-left">
                      <Button
                        variant={isSelected ? "secondary" : "outline"}
                        size="sm"
                        onClick={() => toggleUniversity(university)}
                        disabled={isSelectionDisabled}
                        className={cn(
                          "opacity-0 group-hover:opacity-100 transition-opacity duration-300",
                          isSelected && "opacity-100"
                        )}
                      >
                        {isSelected ? (
                          <>
                            <CheckCircle className="mr-2 h-4 w-4" />
                            已添加
                          </>
                        ) : (
                          <>
                            <PlusCircle className="mr-2 h-4 w-4" />
                            去对比
                          </>
                        )}
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })
            ) : (
              <TableRow>
                <TableCell colSpan={4} className="h-24 text-center">
                  No universities found matching your criteria.
                </TableCell>
              </TableRow>
            )
          }
        </TableBody>
      </Table>
      <UniversityComparisonBar />
    </div>
  );
};
