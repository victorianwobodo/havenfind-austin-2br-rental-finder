import React from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Heart, Car, Shield, UtensilsCrossed, Wind, ParkingCircle, WashingMachine } from 'lucide-react';
import type { Property } from '@shared/types';
import { cn } from '@/lib/utils';
interface PropertyCardProps {
  property: Property;
  isFavorite: boolean;
  onOpenDetail: (property: Property) => void;
  onToggleFavorite: (propertyId: string, isCurrentlyFavorite: boolean) => void;
}
export function PropertyCard({ property, isFavorite, onOpenDetail, onToggleFavorite }: PropertyCardProps) {
  return (
    <motion.div
      whileHover={{ y: -5, scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: 'spring', stiffness: 300, duration: 0.2 }}
      className="h-full"
    >
      <Card
        className="overflow-hidden h-full flex flex-col rounded-2xl shadow-soft transition-shadow hover:shadow-glow cursor-pointer"
        onClick={() => onOpenDetail(property)}
        role="button"
        aria-label={`View details for ${property.title}`}
      >
        <CardHeader className="p-0 relative">
          <img
            src={property.images[0]}
            alt={property.title}
            className="aspect-[4/3] w-full object-cover"
            loading="lazy"
          />
          <Button
            size="icon"
            variant="secondary"
            className="absolute top-3 right-3 rounded-full h-9 w-9 bg-background/70 backdrop-blur-sm hover:bg-background"
            onClick={(e) => {
              e.stopPropagation(); // Prevent card click when favoriting
              onToggleFavorite(property.id, isFavorite);
            }}
            aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
          >
            <Heart className={cn("w-5 h-5 transition-colors", isFavorite ? 'text-red-500 fill-current' : 'text-foreground/80')} />
          </Button>
        </CardHeader>
        <CardContent className="p-4 flex-grow">
          <CardTitle className="text-lg font-semibold mb-1 leading-tight">{property.title}</CardTitle>
          <p className="text-sm text-muted-foreground">{property.neighborhood}</p>
          <p className="text-sm text-muted-foreground mt-1" aria-label={`Square footage: ${property.sqft} sqft`}>{property.sqft} sqft</p>
          <div className="mt-3 flex items-baseline gap-2">
            <p className="text-2xl font-bold text-foreground">${property.rent.toLocaleString()}</p>
            <span className="text-sm text-muted-foreground">/month</span>
          </div>
          <div className="mt-3 flex flex-wrap gap-2 text-xs">
            <Badge variant="secondary" className="flex items-center gap-1"><Car className="w-3 h-3" /> {property.commuteTime} min commute</Badge>
            {property.walkable && <Badge variant="secondary" className="flex items-center gap-1"><Shield className="w-3 h-3" /> Safe & Walkable</Badge>}
          </div>
        </CardContent>
        <CardFooter className="p-4 pt-0 flex flex-wrap gap-2 text-muted-foreground">
          <TooltipProvider>
            {property.parking && (
              <Tooltip>
                <TooltipTrigger><ParkingCircle className="w-4 h-4 text-foreground/70 hover:text-foreground" /></TooltipTrigger>
                <TooltipContent side="top"><p>On-site Parking</p></TooltipContent>
              </Tooltip>
            )}
            {property.inUnitWasher && (
              <Tooltip>
                <TooltipTrigger><WashingMachine className="w-4 h-4 text-foreground/70 hover:text-foreground" /></TooltipTrigger>
                <TooltipContent side="top"><p>In-unit Washer/Dryer</p></TooltipContent>
              </Tooltip>
            )}
            {property.ac && (
              <Tooltip>
                <TooltipTrigger><Wind className="w-4 h-4 text-foreground/70 hover:text-foreground" /></TooltipTrigger>
                <TooltipContent side="top"><p>AC</p></TooltipContent>
              </Tooltip>
            )}
            {property.stainless && (
              <Tooltip>
                <TooltipTrigger><UtensilsCrossed className="w-4 h-4 text-foreground/70 hover:text-foreground" /></TooltipTrigger>
                <TooltipContent side="top"><p>Stainless Steel Appliances</p></TooltipContent>
              </Tooltip>
            )}
          </TooltipProvider>
        </CardFooter>
      </Card>
    </motion.div>
  );
}
export function PropertyCardSkeleton() {
  return (
    <Card className="overflow-hidden rounded-2xl">
      <Skeleton className="aspect-[4/3] w-full" />
      <CardContent className="p-4 space-y-2">
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-8 w-1/3 mt-2" />
      </CardContent>
      <CardFooter className="p-4 pt-0">
        <Skeleton className="h-4 w-full" />
      </CardFooter>
    </Card>
  );
}