export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}
// --- HavenFind App Specific Types ---
export type PropertyType = 'House' | 'Duplex' | 'Townhome';
export type Neighborhood = 'South Lamar' | 'Zilker' | 'Cherrywood' | 'East Austin' | 'Mueller' | 'North Loop' | 'Rosedale';
export interface Property {
  id: string;
  title: string;
  neighborhood: Neighborhood;
  rent: number;
  type: PropertyType;
  bedrooms: number;
  bathrooms: number;
  sqft: number;
  images: string[];
  lat: number;
  lng: number;
  parking: boolean;
  inUnitWasher: boolean;
  ac: boolean;
  stainless: boolean;
  description: string;
  publicLink?: string;
  listingId?: string;
  source?: 'Zillow' | 'Mock';
  availabilityDate?: string;
  commuteTime: number; // in minutes
  walkable: boolean;
}
export interface Filters {
  neighborhoods: Neighborhood[];
  rentRange: [number, number];
  propertyTypes: PropertyType[];
  parking: boolean;
  inUnitWasher: boolean;
  ac: boolean;
  stainless: boolean;
}
// --- Original Template Types (for reference, can be removed if unused) ---
export interface User {
  id: string;
  name: string;
  favorites?: string[]; // Array of Property IDs
}
export interface Chat {
  id:string;
  title: string;
}
export interface ChatMessage {
  id: string;
  chatId: string;
  userId: string;
  text: string;
  ts: number; // epoch millis
}