import { useEffect, useMemo, useState } from 'react';
import { CircleMarker, MapContainer, Popup, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { LocateFixed, MapPin, Search } from 'lucide-react';

export type MapPoint = { latitude: number; longitude: number; accuracy?: number };
export type PublicMapPoint = MapPoint & { id: string; category: string; status: string; areaLabel?: string };

const INDIA_CENTER: [number, number] = [20.5937, 78.9629];

function Recenter({ point }: { point?: MapPoint }) {
  const map = useMap();
  useEffect(() => {
    if (point) map.flyTo([point.latitude, point.longitude], Math.max(map.getZoom(), 16), { duration: 0.5 });
  }, [map, point]);
  return null;
}

function PinSelector({ editable, onChange }: { editable: boolean; onChange?: (point: MapPoint) => void }) {
  useMapEvents({
    click(event) {
      if (editable) onChange?.({ latitude: event.latlng.lat, longitude: event.latlng.lng });
    },
  });
  return null;
}

interface LocationMapProps {
  value?: MapPoint;
  onChange?: (point: MapPoint) => void;
  publicIssues?: PublicMapPoint[];
  editable?: boolean;
  heightClassName?: string;
  addressQuery?: string;
}

export default function LocationMap({ value, onChange, publicIssues = [], editable = false, heightClassName = 'h-64', addressQuery = '' }: LocationMapProps) {
  const [locating, setLocating] = useState(false);
  const [searching, setSearching] = useState(false);
  const [locationError, setLocationError] = useState('');
  const center = useMemo<[number, number]>(() => value ? [value.latitude, value.longitude] : INDIA_CENTER, [value]);

  const useCurrentLocation = () => {
    if (!navigator.geolocation) { setLocationError('GPS is not supported by this browser. Place the pin on the map instead.'); return; }
    setLocating(true); setLocationError('');
    navigator.geolocation.getCurrentPosition(
      (position) => { onChange?.({ latitude: position.coords.latitude, longitude: position.coords.longitude, accuracy: position.coords.accuracy }); setLocating(false); },
      () => { setLocationError('We could not get your location. Enable location permission or place the pin manually.'); setLocating(false); },
      { enableHighAccuracy: true, timeout: 12_000, maximumAge: 60_000 },
    );
  };

  const findLandmark = async () => {
    if (addressQuery.trim().length < 3) { setLocationError('Enter a town, area, or landmark first.'); return; }
    setSearching(true); setLocationError('');
    try {
      // One deliberate user-triggered request keeps this within the public
      // OpenStreetMap geocoder's low-volume use policy.
      const response = await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes=in&q=${encodeURIComponent(addressQuery)}`, { headers: { Accept: 'application/json' } });
      const results = await response.json();
      if (!response.ok || !Array.isArray(results) || !results[0]) throw new Error('not-found');
      onChange?.({ latitude: Number(results[0].lat), longitude: Number(results[0].lon) });
    } catch {
      setLocationError('We could not find that location. Try a more specific landmark or place the pin manually.');
    } finally { setSearching(false); }
  };

  return <div className="space-y-2">
    <div className={`relative overflow-hidden rounded-xl border border-slate-200 ${heightClassName}`}>
      <MapContainer center={center} zoom={value ? 16 : 5} scrollWheelZoom className="h-full w-full" aria-label={editable ? 'Choose report location on map' : 'Nearby issues map'}>
        <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <Recenter point={value} />
        <PinSelector editable={editable} onChange={onChange} />
        {value && <CircleMarker center={[value.latitude, value.longitude]} radius={10} pathOptions={{ color: '#0f766e', fillColor: '#14b8a6', fillOpacity: 0.9 }}><Popup>Your confirmed report location</Popup></CircleMarker>}
        {publicIssues.map((issue) => <CircleMarker key={issue.id} center={[issue.latitude, issue.longitude]} radius={8} pathOptions={{ color: '#0d5c63', fillColor: '#38bdf8', fillOpacity: 0.75 }}><Popup><strong>{issue.category}</strong><br />{issue.areaLabel || 'Approximate area'}<br />{issue.status}</Popup></CircleMarker>)}
      </MapContainer>
      {editable && <div className="absolute right-3 top-3 z-[500] flex gap-2"><button type="button" onClick={findLandmark} disabled={searching} className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-white px-3 text-sm font-semibold text-teal-800 shadow-md disabled:opacity-60"><Search className="h-4 w-4" />{searching ? 'Finding…' : 'Find landmark'}</button><button type="button" onClick={useCurrentLocation} disabled={locating} className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-white px-3 text-sm font-semibold text-teal-800 shadow-md disabled:opacity-60"><LocateFixed className="h-4 w-4" />{locating ? 'Finding…' : 'Use GPS'}</button></div>}
    </div>
    {editable && <p className="flex items-center gap-1 text-xs text-slate-600"><MapPin className="h-3.5 w-3.5 text-teal-700" />Tap the map to adjust the pin. Your precise pin is kept private.</p>}
    {locationError && <p role="alert" className="text-xs text-amber-800">{locationError}</p>}
  </div>;
}
