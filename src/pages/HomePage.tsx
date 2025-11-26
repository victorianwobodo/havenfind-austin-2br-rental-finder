import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Home, Heart, List, Map as MapIcon } from 'lucide-react';
import { Toaster, toast } from 'sonner';
import { useDebounce } from 'react-use';
import { motion } from 'framer-motion';
import { ThemeToggle } from '@/components/ThemeToggle';
import { FiltersPanel } from '@/components/FiltersPanel';
import { PropertyCard, PropertyCardSkeleton } from '@/components/PropertyCard';
import { PropertyDetailModal } from '@/components/PropertyDetailModal';
import { MapView } from '@/components/MapView';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { api } from '@/lib/api-client';
import type { Property, Filters, User, Neighborhood } from '@shared/types';
const MOCK_USER_ID = 'u-demo';
const initialFilters: Filters = {
  neighborhoods: ['South Lamar', 'Zilker', 'East Austin', 'Mueller', 'North Loop', 'Cherrywood', 'Rosedale'],
  rentRange: [1800, 2400],
  propertyTypes: ['House', 'Duplex', 'Townhome'],
  parking: true,
  inUnitWasher: true,
  ac: true,
  stainless: true,
};
export function HomePage() {
  const queryClient = useQueryClient();
  const [filters, setFilters] = useState<Filters>(initialFilters);
  const [debouncedFilters, setDebouncedFilters] = useState<Filters>(initialFilters);
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  useDebounce(() => setDebouncedFilters(filters), 300, [filters]);
  const { data: properties, isLoading: isLoadingProperties } = useQuery({
    queryKey: ['properties', debouncedFilters],
    queryFn: async () => {
      const params = new URLSearchParams();
      // Zip codes enable Zillow API filtering; real integration will use these for live searches.
      const zipMap: Record<Neighborhood, string> = {
        'Zilker': '78704',
        'South Lamar': '78704',
        'East Austin': '78702',
        'Cherrywood': '78723',
        'Mueller': '78758',
        'North Loop': '78751',
        'Rosedale': '78751'
      };
      const selectedZips = [...new Set(debouncedFilters.neighborhoods.map(n => zipMap[n]).filter(Boolean))];
      if (selectedZips.length) {
        params.append('zipCodes', selectedZips.join(','));
      }
      if (debouncedFilters.neighborhoods.length) params.append('neighborhoods', debouncedFilters.neighborhoods.join(','));
      params.append('minRent', debouncedFilters.rentRange[0].toString());
      params.append('maxRent', debouncedFilters.rentRange[1].toString());
      if (debouncedFilters.propertyTypes.length) params.append('propertyTypes', debouncedFilters.propertyTypes.join(','));
      if (debouncedFilters.parking) params.append('parking', 'true');
      if (debouncedFilters.inUnitWasher) params.append('inUnitWasher', 'true');
      if (debouncedFilters.ac) params.append('ac', 'true');
      if (debouncedFilters.stainless) params.append('stainless', 'true');
      const result = await api<{ items: Property[] }>(`/api/properties?${params.toString()}`);
      return result.items;
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
  const { data: user } = useQuery({
    queryKey: ['user', MOCK_USER_ID],
    queryFn: () => api<User>(`/api/users/${MOCK_USER_ID}`),
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
  const favoriteIds = useMemo(() => new Set(user?.favorites || []), [user]);
  const { data: allPropertiesData } = useQuery({
    queryKey: ['properties', 'all'],
    queryFn: async () => {
      const result = await api<{ items: Property[] }>(`/api/properties`);
      return result.items;
    },
    staleTime: Infinity, // This data is static, cache it forever
  });
  const favoriteProperties = useMemo(() => {
    return allPropertiesData?.filter(p => favoriteIds.has(p.id)) || [];
  }, [favoriteIds, allPropertiesData]);
  const toggleFavoriteMutation = useMutation({
    mutationFn: ({ propertyId, isCurrentlyFavorite }: { propertyId: string; isCurrentlyFavorite: boolean }) => {
      return api<User>(`/api/users/${MOCK_USER_ID}/favorites`, {
        method: 'POST',
        body: JSON.stringify({ propertyId, action: isCurrentlyFavorite ? 'remove' : 'add' }),
      });
    },
    onSuccess: (updatedUser, variables) => {
      queryClient.setQueryData(['user', MOCK_USER_ID], updatedUser);
      toast.success(updatedUser.favorites?.includes(variables.propertyId) ? 'Added to favorites!' : 'Removed from favorites.');
    },
    onError: () => {
      toast.error('Failed to update favorites.');
    },
  });
  const handleToggleFavorite = (propertyId: string, isCurrentlyFavorite: boolean) => {
    toggleFavoriteMutation.mutate({ propertyId, isCurrentlyFavorite });
  };
  const clearFilters = useCallback(() => setFilters(initialFilters), []);
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-brand flex items-center justify-center">
              <Home className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold font-display tracking-tight">HavenFind</h1>
          </div>
          <div className="flex items-center gap-2">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon" className="relative" aria-label="View favorites">
                  <Heart className="w-5 h-5" />
                  {favoriteProperties.length > 0 && (
                    <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-brand text-xs text-white">
                      {favoriteProperties.length}
                    </span>
                  )}
                </Button>
              </SheetTrigger>
              <SheetContent>
                <SheetHeader>
                  <SheetTitle>Favorite Properties</SheetTitle>
                </SheetHeader>
                <div className="mt-4 space-y-4">
                  {favoriteProperties.length > 0 ? (
                    favoriteProperties.map(p => (
                      <div key={p.id} className="flex gap-3 items-center cursor-pointer" onClick={() => setSelectedProperty(p)}>
                        <img src={p.images[0]} alt={p.title} className="w-16 h-16 rounded-md object-cover" loading="lazy" />
                        <div>
                          <p className="font-semibold text-sm">{p.title}</p>
                          <p className="text-xs text-muted-foreground">${p.rent.toLocaleString()}</p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-muted-foreground text-center py-8">No favorites yet!</p>
                  )}
                </div>
              </SheetContent>
            </Sheet>
            <ThemeToggle className="relative top-0 right-0" />
          </div>
        </div>
      </header>
      <main>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-8 md:py-10 lg:py-12">
            <div className="text-center space-y-4 animate-fade-in">
              <h2 className="text-4xl md:text-5xl font-display font-bold text-balance leading-tight">
                Find Your <span className="text-brand">Perfect</span> Austin Haven
              </h2>
              <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto text-pretty">
                Curated 2-bedroom rentals in safe, walkable neighborhoods, just for you.
              </p>
            </div>
            <div className="mt-10 space-y-8">
              <FiltersPanel filters={filters} onFiltersChange={setFilters} onClear={clearFilters} />
              <section>
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-2xl font-semibold">
                    {isLoadingProperties ? 'Searching...' : `${properties?.length ?? 0} Properties Found`}
                  </h3>
                  <ToggleGroup type="single" value={viewMode} onValueChange={(value) => value && setViewMode(value as 'list' | 'map')} defaultValue="list">
                    <ToggleGroupItem value="list" aria-label="List view"><List className="h-4 w-4" /></ToggleGroupItem>
                    <ToggleGroupItem value="map" aria-label="Map view"><MapIcon className="h-4 w-4" /></ToggleGroupItem>
                  </ToggleGroup>
                </div>
                {viewMode === 'list' ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
                    {isLoadingProperties ? (
                      Array.from({ length: 6 }).map((_, i) => <PropertyCardSkeleton key={i} />)
                    ) : properties && properties.length > 0 ? (
                      properties.map(property => (
                        <PropertyCard
                          key={property.id}
                          property={property}
                          isFavorite={favoriteIds.has(property.id)}
                          onOpenDetail={setSelectedProperty}
                          onToggleFavorite={handleToggleFavorite}
                        />
                      ))
                    ) : (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="md:col-span-2 lg:col-span-3 text-center py-16 bg-muted/50 rounded-2xl"
                      >
                        <MapIcon className="mx-auto h-12 w-12 text-muted-foreground" />
                        <h4 className="mt-4 text-xl font-semibold">No properties match your criteria</h4>
                        <p className="text-muted-foreground mt-2">Try adjusting your filters or explore Austin on the map!</p>
                        <Button variant="outline" onClick={clearFilters} className="mt-4">Clear All Filters</Button>
                      </motion.div>
                    )}
                  </div>
                ) : (
                  <MapView properties={properties || []} onMarkerClick={setSelectedProperty} />
                )}
              </section>
            </div>
          </div>
        </div>
      </main>
      <footer className="py-6 border-t">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-sm text-muted-foreground">
          <p>Built with ❤️ at Cloudflare</p>
          <p className="text-xs mt-1">Mock user: u-demo — favorites are persisted to a Durable Object.</p>
        </div>
      </footer>
      <PropertyDetailModal
        property={selectedProperty}
        isOpen={!!selectedProperty}
        isFavorite={selectedProperty ? favoriteIds.has(selectedProperty.id) : false}
        onOpenChange={(isOpen) => !isOpen && setSelectedProperty(null)}
        onToggleFavorite={handleToggleFavorite}
      />
      <Toaster richColors closeButton />
    </div>
  );
}