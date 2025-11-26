import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import MarkerClusterGroup from 'react-leaflet-cluster';
import 'leaflet/dist/leaflet.css';
// DO NOT import 'react-leaflet-cluster/lib/styles.scss'; it does not exist and crashes the build.
// The component provides basic clustering functionality without this file.
import type { Property } from '@shared/types';
// Fix for default marker icon issue with webpack
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});
interface MapViewProps {
  properties: Property[];
  onMarkerClick: (property: Property) => void;
}
const AUSTIN_CENTER: [number, number] = [30.2672, -97.7431];
export function MapView({ properties, onMarkerClick }: MapViewProps) {
  const markers = React.useMemo(() => {
    if (!properties || properties.length === 0) {
      return null;
    }
    return properties.map(p => (
      <Marker key={p.id} position={[p.lat, p.lng]} eventHandlers={{ click: () => onMarkerClick(p) }}>
        <Popup>
          <div className="font-sans">
            <img src={p.images[0]} alt={p.title} className="w-full h-24 object-cover rounded-md mb-2" loading="lazy" />
            <h3 className="font-bold text-sm">{p.title}</h3>
            <p className="text-xs text-muted-foreground">{p.neighborhood}</p>
            <p className="font-semibold text-sm mt-1">${p.rent.toLocaleString()}</p>
          </div>
        </Popup>
      </Marker>
    ));
  }, [properties, onMarkerClick]);
  return (
    <div className="h-[500px] md:h-[600px] lg:h-full w-full rounded-2xl overflow-hidden border shadow-soft">
      <MapContainer center={AUSTIN_CENTER} zoom={12} scrollWheelZoom={true} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MarkerClusterGroup chunkedLoading>
          {markers}
        </MarkerClusterGroup>
      </MapContainer>
    </div>
  );
}