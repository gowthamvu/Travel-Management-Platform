import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const PIN_STYLES = {
  destination: { color: '#1D4ED8', label: 'D', title: 'Destination' },
  hotel: { color: '#0284C7', label: 'H', title: 'Hotel' },
  attraction: { color: '#D97706', label: 'A', title: 'Attraction' },
  user: { color: '#DC2626', label: 'You', title: 'Your Location' },
};

function createPinIcon(type, isSelected = false) {
  const cfg = PIN_STYLES[type] || PIN_STYLES.destination;
  const size = isSelected ? 36 : 28;
  const ring = isSelected ? 'box-shadow:0 0 0 4px rgba(56,189,248,0.45);' : '';
  return L.divIcon({
    className: 'tourmate-map-pin',
    html: `<div style="width:${size}px;height:${size}px;border-radius:9999px;background:${cfg.color};color:#fff;font-weight:700;font-size:${
      type === 'user' ? '10px' : '12px'
    };display:flex;align-items:center;justify-content:center;border:2px solid #fff;${ring}">${
      cfg.label
    }</div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
  });
}

export function buildOsmDirectionsUrl(lat, lng, userCoords = null) {
  if (userCoords?.lat && userCoords?.lng) {
    return `https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=${userCoords.lat}%2C${userCoords.lng}%3B${lat}%2C${lng}`;
  }
  return `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=15/${lat}/${lng}`;
}

export function buildGoogleMapsSearchUrl(query, lat, lng) {
  if (lat !== undefined && lng !== undefined) {
    return `https://www.google.com/maps/search/${encodeURIComponent(query)}/@${lat},${lng},13z`;
  }
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export function buildGoogleDirectionsUrl(lat, lng, userCoords = null) {
  if (userCoords?.lat && userCoords?.lng) {
    return `https://www.google.com/maps/dir/?api=1&origin=${userCoords.lat},${userCoords.lng}&destination=${lat},${lng}`;
  }
  return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
}

/**
 * Reusable Leaflet + OpenStreetMap component safe under React 18 StrictMode.
 */
export default function InteractiveMap({
  center = [12.4244, 75.7382],
  zoom = 11,
  markers = [],
  userCoords = null,
  selectedMarkerId = null,
  onSelectMarker,
  heightClass = 'h-[440px]',
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const layerGroupRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center,
      zoom,
      scrollWheelZoom: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    layerGroupRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const layerGroup = layerGroupRef.current;
    if (!map || !layerGroup) return;

    layerGroup.clearLayers();
    const bounds = [];

    markers.forEach((item) => {
      if (typeof item.lat !== 'number' || typeof item.lng !== 'number') return;
      const isSelected = selectedMarkerId && selectedMarkerId === item.id;
      const marker = L.marker([item.lat, item.lng], {
        icon: createPinIcon(item.type, isSelected),
      });

      const dirUrl = buildOsmDirectionsUrl(item.lat, item.lng, userCoords);
      const googleDirUrl = buildGoogleDirectionsUrl(item.lat, item.lng, userCoords);
      const safeName = String(item.name || '').replace(/[<>&"]/g, '');
      const safeSub = String(item.subtitle || '').replace(/[<>&"]/g, '');

      marker.bindPopup(
        `<div style="min-width:190px;font-family:Inter,sans-serif;">
          <strong style="color:#0F172A;font-size:13px;">${safeName}</strong>
          <div style="color:#475569;font-size:11px;margin-top:2px;">${safeSub}</div>
          <div style="display:flex;gap:10px;margin-top:6px;">
            <a href="${dirUrl}" target="_blank" rel="noopener noreferrer" style="color:#0284C7;font-size:11px;font-weight:600;text-decoration:none;">OSM Route →</a>
            <a href="${googleDirUrl}" target="_blank" rel="noopener noreferrer" style="color:#1D4ED8;font-size:11px;font-weight:600;text-decoration:none;">Google Maps →</a>
          </div>
        </div>`
      );

      marker.on('click', () => {
        if (onSelectMarker) onSelectMarker(item);
      });

      marker.addTo(layerGroup);
      bounds.push([item.lat, item.lng]);
    });

    if (userCoords?.lat && userCoords?.lng) {
      const userMarker = L.marker([userCoords.lat, userCoords.lng], {
        icon: createPinIcon('user', true),
      });
      userMarker.bindPopup('<strong>Your Current Location</strong>');
      userMarker.addTo(layerGroup);
      bounds.push([userCoords.lat, userCoords.lng]);
    }

    if (bounds.length > 1) {
      map.fitBounds(bounds, { padding: [42, 42], maxZoom: 13 });
    } else if (bounds.length === 1) {
      map.setView(bounds[0], zoom);
    } else {
      map.setView(center, zoom);
    }
  }, [markers, userCoords, selectedMarkerId, center, zoom, onSelectMarker]);

  return (
    <div className="relative overflow-hidden rounded-2xl border border-sand-200 bg-sand-100 shadow-card dark:border-slate-800 dark:bg-slate-900">
      <div ref={containerRef} className={`w-full ${heightClass} z-0`} />
      <div className="flex flex-wrap items-center gap-4 border-t border-sand-200 bg-white px-4 py-2.5 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
        <span className="inline-flex items-center gap-1.5 font-medium">
          <span className="inline-block h-3 w-3 rounded-full bg-forest-700" /> Destination (D)
        </span>
        <span className="inline-flex items-center gap-1.5 font-medium">
          <span className="inline-block h-3 w-3 rounded-full bg-coastal-600" /> Hotel (H)
        </span>
        <span className="inline-flex items-center gap-1.5 font-medium">
          <span className="inline-block h-3 w-3 rounded-full bg-amber-600" /> Attraction (A)
        </span>
        {userCoords && (
          <span className="inline-flex items-center gap-1.5 font-medium">
            <span className="inline-block h-3 w-3 rounded-full bg-red-600" /> Your Location
          </span>
        )}
      </div>
    </div>
  );
}
