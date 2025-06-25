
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
import { isoEnCountryCodes } from "~/lib/geo";

export const regionCountries = [
  "CN",
  "US",// "United States",
  "GB",// "United Kingdom",
  "CA",// "Canada",
  "AU",// "Australia",
  "GR",// "Germany",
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

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="md:max-w-3xl sm:max-w-sm">
        <DialogHeader className="text-muted-foreground">
          <DialogTitle>Filter Universities</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 pt-4">
          <div className="space-y-3">
            <Label className="text-base font-semibold">Region</Label>
            <div>
              <Button variant={filterOptions.region === 'global' ? 'default' : 'outline'} onClick={handleGlobalClick}>Global (Show All)</Button>
            </div>
          </div>

          <div className="space-y-3">
            <Label className="text-base font-semibold">Hot Region Countries</Label>
            <div className="flex flex-wrap gap-2">
              {regionCountries.map((country) => (
                <Button
                  key={country}
                  variant={filterOptions.region === 'regions' && filterOptions.selectedCountries.includes(country) ? 'default' : 'outline'}
                  onClick={() => handleCountryClick(country)}
                >
                  {isoEnCountryCodes[country]}
                </Button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <Label className="text-base font-semibold">Continents</Label>
            <div className="flex flex-wrap gap-2">
              {continents.map((continent) => (
                <Button
                  key={continent}
                  variant={filterOptions.region === 'continents' && filterOptions.selectedContinents.includes(continent) ? 'default' : 'outline'}
                  onClick={() => handleContinentClick(continent)}
                >
                  {continent}
                </Button>
              ))}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
