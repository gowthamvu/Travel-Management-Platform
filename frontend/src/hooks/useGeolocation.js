import { useState } from 'react';

export function useGeolocation() {
  const [coords, setCoords] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const requestLocation = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.');
      return;
    }
    setLoading(true);
    setError('');
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCoords({
          lat: Number(position.coords.latitude.toFixed(5)),
          lng: Number(position.coords.longitude.toFixed(5)),
        });
        setLoading(false);
      },
      (err) => {
        setError(
          err.code === 1
            ? 'Location permission denied. You can still explore any destination from the selector.'
            : 'Unable to determine your current location right now.'
        );
        setLoading(false);
      },
      { enableHighAccuracy: false, timeout: 8000 }
    );
  };

  return { coords, loading, error, requestLocation, clearCoords: () => setCoords(null) };
}
