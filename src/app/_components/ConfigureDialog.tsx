
import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "~/components/ui/dialog";
import { Button } from "~/components/ui/button";
import { Checkbox } from "~/components/ui/checkbox";
import { Slider } from "~/components/ui/slider";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "~/components/ui/table";
import type { WeightConfig } from "~/types/university";
import { Award, GraduationCap, Landmark, Users, UsersRound } from 'lucide-react';
import { useTranslations } from "next-intl";

const parameterIcons: { [key: string]: React.ElementType } = {
  "Reputation": Award,
  "Academic Performance": GraduationCap,
  "Endowment": Landmark,
  "Faculty": Users,
  "Alumni": UsersRound,
};

interface ConfigureDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  weightConfig: WeightConfig[];
  onWeightChange: (config: WeightConfig[]) => void;
}

export const ConfigureDialog: React.FC<ConfigureDialogProps> = ({
  open,
  onOpenChange,
  weightConfig,
  onWeightChange,
}) => {
  const t = useTranslations();
  const handleValueChange = (index: number, newValue: number[]) => {
    const newConfig: any = [...weightConfig];
    newConfig[index].value = newValue[0];
    newConfig[index].weight = newValue[0];
    onWeightChange(newConfig);
  };

  const handleEnabledChange = (index: number, enabled: boolean) => {
    const newConfig: any = [...weightConfig];
    newConfig[index].enabled = enabled;
    if (!enabled) {
      newConfig[index].weight = 0;
    } else {
      newConfig[index].weight = newConfig[index].value;
    }
    onWeightChange(newConfig);
  };

  const totalWeight = weightConfig
    .filter(config => config.enabled)
    .reduce((sum, config) => sum + config.weight, 0);

  const handleApply = () => {
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="lg:max-w-4xl">
        <DialogHeader>
          <DialogTitle className="text-muted-foreground">{t('adjust-ranking-weights')}</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          <div className="bg-muted/50 p-4 rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('parameter')}</TableHead>
                  <TableHead className="w-64">{t('slider')}</TableHead>
                  <TableHead className="w-20">{t('value')}</TableHead>
                  <TableHead className="w-20">{t('weight')}</TableHead>
                  <TableHead className="w-20">{t('enabled')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {weightConfig.map((config, index) => {
                  const Icon = parameterIcons[config.parameter];
                  return (
                    <TableRow key={config.parameter}>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-3">
                          {Icon && <Icon className="h-5 w-5 text-muted-foreground" />}
                          <span>{config.parameter}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Slider
                          value={[config.value]}
                          onValueChange={(value) => handleValueChange(index, value)}
                          max={100}
                          min={0}
                          step={1}
                          disabled={!config.enabled}
                          className={!config.enabled ? "opacity-50" : ""}
                        />
                      </TableCell>
                      <TableCell>
                        <span className={!config.enabled ? "text-muted-foreground" : ""}>
                          {config.value}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className={!config.enabled ? "text-muted-foreground" : ""}>
                          {config.enabled ? `${((config.weight / Math.max(totalWeight, 1)) * 100).toFixed(1)}%` : "0.0%"}
                        </span>
                      </TableCell>
                      <TableCell>
                        <Checkbox
                          checked={config.enabled}
                          onCheckedChange={(checked) =>
                            handleEnabledChange(index, checked as boolean)
                          }
                        />
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>

          <div className="flex justify-end space-x-2 pt-4">
            {/* <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button> */}
            <Button onClick={handleApply}>
              {t('apply')}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
