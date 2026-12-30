import { useEffect, useRef } from 'react';
import * as mapboxgl from 'mapbox-gl/esm';
import 'mapbox-gl/dist/mapbox-gl.css';
import MapboxGeocoder from '@mapbox/mapbox-gl-geocoder';
import '@mapbox/mapbox-gl-geocoder/dist/mapbox-gl-geocoder.css';
import { DEFAULT_LOCATION } from '../data/location';

const geocodeCache = new Map();

function formatNominatimAddress(data) {
  if (!data) return '';
  const addr = data.address || {};
  const streetPart = [addr.house_number, addr.road]
    .filter(Boolean)
    .join(' ')
    .trim();
  const areaParts = [
    addr.suburb || addr.quarter || addr.neighbourhood,
    addr.city_district || addr.county || addr.district,
    addr.city || addr.town || addr.state,
  ].filter(Boolean);

  const parts = [];
  if (data.name && data.name !== addr.road && data.name !== streetPart) {
    parts.push(data.name);
  }
  if (streetPart) {
    parts.push(streetPart);
  }
  for (const part of areaParts) {
    if (!parts.includes(part)) {
      parts.push(part);
    }
  }
  return parts.join(', ') || data.display_name || '';
}

async function fetchNominatimAddress(lng, lat, signal) {
  const url =
    `https://nominatim.openstreetmap.org/reverse` +
    `?lat=${lat}&lon=${lng}&format=jsonv2&addressdetails=1&zoom=18&accept-language=vi`;
  const response = await fetch(url, { signal });
  if (!response.ok) return { address: '', score: 0 };
  const data = await response.json();
  const address = formatNominatimAddress(data);
  const addr = data.address || {};
  const hasExact = Boolean(addr.house_number || data.name);
  const score = hasExact ? 3 : addr.road ? 2 : address ? 1 : 0;
  return { address, score };
}

async function fetchSearchBoxAddress(lng, lat, token, signal) {
  const url =
    `https://api.mapbox.com/search/searchbox/v1/reverse` +
    `?longitude=${lng}&latitude=${lat}&language=vi&limit=1&access_token=${encodeURIComponent(token)}`;
  const response = await fetch(url, { signal });
  if (!response.ok) return { address: '', score: 0 };
  const data = await response.json();
  const props = data.features?.[0]?.properties;
  if (!props) return { address: '', score: 0 };

  const address =
    props.name &&
    props.full_address &&
    !props.full_address.startsWith(props.name)
      ? `${props.name}, ${props.full_address}`
      : props.full_address || props.name || props.place_formatted || '';

  const type = props.feature_type;
  const score =
    type === 'poi' || type === 'address' || type === 'secondary_address'
      ? 3
      : type === 'street'
        ? 2
        : 1;
  return { address, score };
}

async function fetchMapboxV5Address(lng, lat, token, signal) {
  const url =
    `https://api.mapbox.com/geocoding/v5/mapbox.places/${lng},${lat}.json` +
    `?access_token=${encodeURIComponent(token)}&language=vi&limit=1`;
  const response = await fetch(url, { signal });
  if (!response.ok) return '';
  const data = await response.json();
  return data.features?.[0]?.place_name || '';
}

async function reverseGeocode(lng, lat, token, signal) {
  const cacheKey = `${lng.toFixed(5)},${lat.toFixed(5)}`;
  if (geocodeCache.has(cacheKey)) {
    return geocodeCache.get(cacheKey);
  }

  const [nominatimRes, searchBoxRes] = await Promise.allSettled([
    fetchNominatimAddress(lng, lat, signal),
    fetchSearchBoxAddress(lng, lat, token, signal),
  ]);

  if (signal.aborted) {
    throw new DOMException('Aborted', 'AbortError');
  }

  const candidates = [];
  if (nominatimRes.status === 'fulfilled' && nominatimRes.value.address) {
    candidates.push(nominatimRes.value);
  }
  if (searchBoxRes.status === 'fulfilled' && searchBoxRes.value.address) {
    candidates.push(searchBoxRes.value);
  }

  let bestAddress = '';
  if (candidates.length > 0) {
    candidates.sort((a, b) => b.score - a.score);
    bestAddress = candidates[0].address;
  } else {
    try {
      bestAddress = await fetchMapboxV5Address(lng, lat, token, signal);
    } catch (err) {
      if (err.name === 'AbortError') throw err;
    }
  }

  if (bestAddress) {
    geocodeCache.set(cacheKey, bestAddress);
  }
  return bestAddress;
}

function MapView({
  onLocationChange,
  className = '',
  showSearch = true,
  allowSelect = Boolean(onLocationChange),
  scrollZoom = true,
  zoom = 15,
  ariaLabel = 'Bản đồ vị trí',
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const callbackRef = useRef(onLocationChange);
  const geocodeAbortRef = useRef(null);
  const token = import.meta.env.VITE_MAPBOX_TOKEN;

  useEffect(() => {
    callbackRef.current = onLocationChange;
  }, [onLocationChange]);

  useEffect(() => {
    if (!token || !containerRef.current) return;

    const map = new mapboxgl.Map({
      accessToken: token,
      container: containerRef.current,
      style: 'mapbox://styles/mapbox/streets-v12',
      center: DEFAULT_LOCATION,
      zoom,
      scrollZoom,
    });
    mapRef.current = map;
    map.addControl(new mapboxgl.NavigationControl());

    const marker = new mapboxgl.Marker({ color: '#e63946' })
      .setLngLat(DEFAULT_LOCATION)
      .addTo(map);
    markerRef.current = marker;

    let geocoder = null;
    async function resolvePointAddress(lng, lat) {
      geocodeAbortRef.current?.abort();
      const controller = new AbortController();
      geocodeAbortRef.current = controller;
      callbackRef.current?.({ lng, lat, address: '', loadingAddress: true });
      try {
        const address = await reverseGeocode(lng, lat, token, controller.signal);
        if (!controller.signal.aborted) {
          callbackRef.current?.({ lng, lat, address, loadingAddress: false });
        }
      } catch (err) {
        if (err.name !== 'AbortError') {
          callbackRef.current?.({ lng, lat, address: '', loadingAddress: false });
        }
      }
    }

    function handleSearchResult(event) {
      const center = event.result?.center;
      if (!Array.isArray(center) || center.length < 2) return;
      const [lng, lat] = center;
      const placeName = event.result?.place_name || event.result?.text || '';
      marker.setLngLat([lng, lat]);
      if (placeName) {
        geocodeAbortRef.current?.abort();
        callbackRef.current?.({
          lng,
          lat,
          address: placeName,
          loadingAddress: false,
        });
      } else {
        resolvePointAddress(lng, lat);
      }
    }

    if (showSearch) {
      geocoder = new MapboxGeocoder({
        accessToken: token,
        mapboxgl,
        marker: false,
        language: 'vi',
        placeholder: 'Tìm địa điểm...',
      });
      map.addControl(geocoder, 'top-left');
      geocoder.on('result', handleSearchResult);
    }

    function selectPoint(event) {
      const { lng, lat } = event.lngLat;
      marker.setLngLat([lng, lat]);
      resolvePointAddress(lng, lat);
    }

    if (allowSelect) {
      map.on('click', selectPoint);
    }

    return () => {
      geocodeAbortRef.current?.abort();
      if (geocoder) {
        geocoder.off('result', handleSearchResult);
      }
      if (allowSelect) {
        map.off('click', selectPoint);
      }
      marker.remove();
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, [token, showSearch, allowSelect, scrollZoom, zoom]);

  if (!token) {
    return (
      <p role="alert" className="map-token-alert">
        Chưa cấu hình VITE_MAPBOX_TOKEN.
      </p>
    );
  }
  return (
    <div
      ref={containerRef}
      className={className ? `map-container ${className}` : 'map-container'}
      aria-label={ariaLabel}
    />
  );
}
export default MapView;
