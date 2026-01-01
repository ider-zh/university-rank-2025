
import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "~/components/ui/dialog";
import { Button } from "~/components/ui/button";
import { Label } from "~/components/ui/label";
import type { FilterOptions } from "~/types/university";
import { isoEnCountryCodes, isoZhCountryCodes } from "~/lib/geo";
import { useLocale, useTranslations } from "next-intl";

export const regionCountries = [
  "CN",
  "US",// "United States",
  "GB",// "United Kingdom",
  "CA",// "Canada",
  "AU",// "Australia",
  "GR",// "Germany",
  "DE",// ""
  "FR",// "France",
  "NL",// "Netherlands",
  "CH",// "Switzerland"
  "JP",
  "HK",
];

export const continents = [
  "Americas",
  "Europe",
  "Asia",
  "Africa",
  "Oceania"
];

export const continentsTranslations: Record<string, string> = {
  "Americas": "美洲",
  "Europe": "欧洲",
  "Asia": "亚洲",
  "Africa": "非洲",
  "Oceania": "大洋洲"
};

interface FilterDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onFilterChange: (options: FilterOptions) => void;
  filterOptions: FilterOptions;
}

export const FilterDialog: React.FC<FilterDialogProps> = ({
  open,
  onOpenChange,
  onFilterChange,
  filterOptions,
}) => {
  const handleGlobalClick = () => {
    onFilterChange({
      region: 'global',
      selectedCountries: [],
      selectedContinents: [],
    });
    onOpenChange(false);
  };

  const handleCountryClick = (country: string) => {
    onFilterChange({
      region: 'regions',
      selectedCountries: [country],
      selectedContinents: [],
    });
    onOpenChange(false);
  };

  const handleContinentClick = (continent: string) => {
    onFilterChange({
      region: 'continents',
      selectedCountries: [],
      selectedContinents: [continent],
    });
    onOpenChange(false);
  };
  const local = useLocale();
  const t = useTranslations("FilterDialog");
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="md:max-w-3xl sm:max-w-sm">
        <DialogHeader className="text-muted-foreground">
          <DialogTitle>{t('filter-universities')}</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 pt-4">
          <div className="space-y-3">
            <Label className="text-base font-semibold">{t('region')}</Label>
            <div>
              <Button variant={filterOptions.region === 'global' ? 'default' : 'outline'} onClick={handleGlobalClick}>{t('global-show-all')}</Button>
            </div>
          </div>

          <div className="space-y-3">
            <Label className="text-base font-semibold">{t('hot-region-areas')}</Label>
            <div className="flex flex-wrap gap-2">
              {regionCountries.map((country) => (
                <Button
                  key={country}
                  variant={filterOptions.region === 'regions' && filterOptions.selectedCountries.includes(country) ? 'default' : 'outline'}
                  onClick={() => handleCountryClick(country)}
                >
                  {local === "en" ? isoEnCountryCodes[country] : isoZhCountryCodes[country]}
                </Button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <Label className="text-base font-semibold">{t('continents')}</Label>
            <div className="flex flex-wrap gap-2">
              {continents.map((continent) => (
                <Button
                  key={continent}
                  variant={filterOptions.region === 'continents' && filterOptions.selectedContinents.includes(continent) ? 'default' : 'outline'}
                  onClick={() => handleContinentClick(continent)}
                >
                  {local === "en" ? continent : continentsTranslations[continent]}
                </Button>
              ))}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
