import React from 'react';
import { motion } from 'framer-motion';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import type { Property } from '@shared/types';
import { Heart, Car, Shield, UtensilsCrossed, Wind, ParkingCircle, WashingMachine, BedDouble, Bath, Square, ExternalLink } from 'lucide-react';
import { cn } from '@/lib/utils';
interface PropertyDetailModalProps {
  property: Property | null;
  isOpen: boolean;
  isFavorite: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onToggleFavorite: (propertyId: string, isCurrentlyFavorite: boolean) => void;
}
export function PropertyDetailModal({ property, isOpen, isFavorite, onOpenChange, onToggleFavorite }: PropertyDetailModalProps) {
  if (!property) return null;
  const publicListingButton = (
    <Button
      variant="outline"
      onClick={() => property.publicLink ? window.open(property.publicLink, '_blank') : null}
      disabled={!property.publicLink}
      className="w-full sm:w-auto"
      aria-label={property.publicLink ? `View public listing: ${property.title}` : 'No public listing available'}
    >
      <ExternalLink className="w-4 h-4 mr-2" /> View Public Listing
    </Button>
  );
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl p-0" asChild>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          transition={{ duration: 0.3, ease: 'easeInOut' }}
        >
          <DialogHeader className="p-6 pb-0">
            <DialogTitle className="text-2xl font-bold">{property.title}</DialogTitle>
            <DialogDescription>{property.neighborhood} &bull; {property.type}</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 max-h-[80vh] overflow-y-auto">
            <div>
              <Carousel className="w-full rounded-lg overflow-hidden">
                <CarouselContent>
                  {property.images.map((img, index) => (
                    <CarouselItem key={index}>
                      <img src={img} alt={`${property.title} view ${index + 1}`} className="aspect-video w-full object-cover" loading="lazy" />
                    </CarouselItem>
                  ))}
                </CarouselContent>
                <CarouselPrevious className="left-2" />
                <CarouselNext className="right-2" />
              </Carousel>
              <div className="mt-4 flex items-baseline gap-2">
                <p className="text-3xl font-bold text-foreground">${property.rent.toLocaleString()}</p>
                <span className="text-base text-muted-foreground">/month</span>
              </div>
              <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-4 text-center text-sm text-muted-foreground">
                  <div className="flex flex-col items-center gap-1"><BedDouble className="w-5 h-5 text-foreground/80" /> {property.bedrooms} Beds</div>
                  <div className="flex flex-col items-center gap-1"><Bath className="w-5 h-5 text-foreground/80" /> {property.bathrooms} Baths</div>
                  <div className="flex flex-col items-center gap-1"><Square className="w-5 h-5 text-foreground/80" /> {property.sqft} sqft</div>
              </div>
            </div>
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold mb-2">Description</h3>
                <p className="text-sm text-muted-foreground">{property.description}</p>
              </div>
              <div>
                <h3 className="font-semibold mb-2">Highlights</h3>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="outline" className="flex items-center gap-1.5"><Car className="w-3.5 h-3.5 text-violet" /> {property.commuteTime} min commute</Badge>
                  {property.walkable && <Badge variant="outline" className="flex items-center gap-1.5"><Shield className="w-3.5 h-3.5 text-violet" /> Safe & Walkable</Badge>}
                  {property.stainless && <Badge variant="outline" className="flex items-center gap-1.5"><UtensilsCrossed className="w-3.5 h-3.5 text-violet" /> Modern Kitchen</Badge>}
                </div>
              </div>
              <div>
                <h3 className="font-semibold mb-2">Amenities</h3>
                <ul className="grid grid-cols-2 gap-2 text-sm text-muted-foreground">
                  <li className="flex items-center gap-2">{property.parking ? '✅' : '❌'} On-site Parking</li>
                  <li className="flex items-center gap-2">{property.inUnitWasher ? '✅' : '❌'} In-unit W/D</li>
                  <li className="flex items-center gap-2">{property.ac ? '✅' : '❌'} Air Conditioning</li>
                  <li className="flex items-center gap-2">{property.stainless ? '✅' : '❌'} Stainless Appliances</li>
                </ul>
              </div>
            </div>
          </div>
          <DialogFooter className="p-6 pt-0 sm:justify-between gap-2 flex-col sm:flex-row">
            <Button
              variant="outline"
              onClick={() => onToggleFavorite(property.id, isFavorite)}
              className="w-full sm:w-auto"
            >
              <Heart className={cn("w-4 h-4 mr-2 transition-colors", isFavorite ? 'text-red-500 fill-current' : '')} />
              {isFavorite ? 'Saved' : 'Save'}
            </Button>
            <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
              {property.publicLink ? (
                publicListingButton
              ) : (
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      {/* The disabled button needs a wrapper for the tooltip to work */}
                      <span tabIndex={0}>{publicListingButton}</span>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>No public listing available for this property</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              )}
              <Button asChild className="w-full sm:w-auto bg-brand hover:bg-brand-dark">
                <a href="mailto:agent@havenfind.com">Contact Agent</a>
              </Button>
            </div>
          </DialogFooter>
        </motion.div>
      </DialogContent>
    </Dialog>
  );
}