import React from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Card, CardContent } from '@/components/ui/card';
import type { Filters, Neighborhood, PropertyType } from '@shared/types';
import { X } from 'lucide-react';
interface FiltersPanelProps {
  filters: Filters;
  onFiltersChange: (newFilters: Filters) => void;
  onClear: () => void;
}
const allNeighborhoods: Neighborhood[] = ['South Lamar', 'Zilker', 'Cherrywood', 'East Austin', 'Mueller', 'North Loop', 'Rosedale'];
const allPropertyTypes: PropertyType[] = ['House', 'Duplex', 'Townhome'];
export function FiltersPanel({ filters, onFiltersChange, onClear }: FiltersPanelProps) {
  const handleNeighborhoodChange = (value: string[]) => {
    onFiltersChange({ ...filters, neighborhoods: value as Neighborhood[] });
  };
  const handlePropertyTypeChange = (value: string[]) => {
    onFiltersChange({ ...filters, propertyTypes: value as PropertyType[] });
  };
  const handleRentChange = (value: number[]) => {
    onFiltersChange({ ...filters, rentRange: [value[0], value[1]] });
  };
  const handleSwitchChange = (key: keyof Filters, checked: boolean) => {
    onFiltersChange({ ...filters, [key]: checked });
  };
  return (
    <Card className="bg-card/80 backdrop-blur-sm border-border/50 shadow-soft">
      <CardContent className="p-4 md:p-6 space-y-6">
        <div className="space-y-2">
          <Label className="font-semibold">Neighborhoods</Label>
          <ToggleGroup type="multiple" value={filters.neighborhoods} onValueChange={handleNeighborhoodChange} className="flex-wrap justify-start">
            {allNeighborhoods.map(n => <ToggleGroupItem key={n} value={n} aria-label={n}>{n}</ToggleGroupItem>)}
          </ToggleGroup>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label className="font-semibold">Property Type</Label>
            <ToggleGroup type="multiple" value={filters.propertyTypes} onValueChange={handlePropertyTypeChange} className="flex-wrap justify-start">
              {allPropertyTypes.map(t => <ToggleGroupItem key={t} value={t} aria-label={t}>{t}</ToggleGroupItem>)}
            </ToggleGroup>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <Label htmlFor="rent-slider" className="font-semibold">Monthly Rent</Label>
              <span className="text-sm font-medium text-foreground">${filters.rentRange[0]} - ${filters.rentRange[1]}</span>
            </div>
            <Slider
              id="rent-slider"
              min={1500}
              max={3000}
              step={50}
              value={filters.rentRange}
              onValueChange={handleRentChange}
            />
          </div>
        </div>
        <div className="space-y-2">
          <Label className="font-semibold">Must-Haves</Label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2">
            {(['ac', 'parking', 'inUnitWasher', 'stainless'] as const).map(key => (
              <div key={key} className="flex items-center space-x-2">
                <Switch
                  id={key}
                  checked={!!filters[key]}
                  onCheckedChange={(checked) => handleSwitchChange(key, checked)}
                />
                <Label htmlFor={key} className="capitalize cursor-pointer">
                  {key.replace('inUnitWasher', 'W/D In-Unit').replace(/([A-Z])/g, ' $1')}
                </Label>
              </div>
            ))}
          </div>
        </div>
        <div className="flex justify-end">
          <Button variant="ghost" onClick={onClear} className="text-sm">
            <X className="w-4 h-4 mr-2" />
            Clear Filters
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}