
import React from 'react';
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { SlidersHorizontal, Filter, RotateCcw, Search, ChevronDown } from "lucide-react";
import type { DisciplineType, FilterOptions } from '~/types/university';
import { isoEnCountryCodes, isoZhCountryCodes } from '~/lib/geo';
import { useLocale, useTranslations } from 'next-intl';
import { continentsTranslations } from '../FilterDialog';
import { GetDisciplineSelectRender } from './DisciplineDialog';

interface ControlsProps {
  onConfigureOpen: () => void;
  onFilterOpen: () => void;
  onDisplineOpen: () => void;
  onReset: () => void;
  searchTerm: string;
  onSearchChange: (term: string) => void;
  filterOptions: FilterOptions;
  discipline: DisciplineType;
}

export const Controls: React.FC<ControlsProps> = ({
  onConfigureOpen,
  onFilterOpen,
  onDisplineOpen,
  onReset,
  searchTerm,
  onSearchChange,
  filterOptions,
  discipline,
}) => {
  const local = useLocale()
  const t = useTranslations('Controls');
  const getFilterText = () => {
    if (filterOptions.region === 'regions' && filterOptions.selectedCountries.length > 0) {
      return t('region') + `: ${filterOptions.selectedCountries.map((country: string) => local === "en" ? isoEnCountryCodes[country] : isoZhCountryCodes[country]).join(', ')}`;
    }
    if (filterOptions.region === 'continents' && filterOptions.selectedContinents.length > 0) {
      return t('region') + (local === "en" ? `: ${filterOptions.selectedContinents.join(', ')}` : `: ${filterOptions.selectedContinents.map(item => continentsTranslations[item]).join(', ')}`);
    }
    return t('region-global');
  };
  const getDisciplineComponent = () => {
    if (discipline !== 'All') {
      // return t('discipline') + `: ${discipline}`;
      return <GetDisciplineSelectRender selectedDiscipline={discipline} />
    }
    return <div className='flex items-center gap-2'> <Filter className="h-4 w-4" /> {t('discipline-global')}</div>;
  };


  return (
    <div className="flex flex-col sm:flex-row gap-4 mb-6 justify-between items-center">
      <div className="flex gap-4">
        <Button
          onClick={onConfigureOpen}
          className="flex items-center gap-2"
        >
          <SlidersHorizontal className="h-4 w-4" />
          {/* Configure */}
          {/* Adjust */}
        </Button>
        <Button
          onClick={onFilterOpen}
          variant="outline"
          className="flex items-center gap-2"
        >
          <Filter className="h-4 w-4" />
          <span>{getFilterText()}</span>
          <ChevronDown className="h-4 w-4 opacity-50" />
        </Button>
        <Button
          onClick={onDisplineOpen}
          variant="outline"
          className="flex items-center gap-2"
        >

          {getDisciplineComponent()}
          <ChevronDown className="h-4 w-4 opacity-50" />
        </Button>
        <Button
          onClick={onReset}
          variant="outline"
          className="flex items-center gap-2"
        >
          <RotateCcw className="h-4 w-4" />
          {t("reset")}
        </Button>
      </div>
      <div className="relative w-full sm:w-auto sm:max-w-md md:w-sm md:max-w-3xl">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          type="text"
          placeholder={t("search_placeholder")}
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-10 w-full"
        />
      </div>
    </div>
  );
};
