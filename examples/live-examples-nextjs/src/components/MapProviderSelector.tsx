import React from 'react';
import { isWmsProvider, MapProvider } from "../types"

const ALL_PROVIDERS: { value: MapProvider; label: string }[] = [
  { value: "geobase", label: "Geobase" },
  { value: "mapbox", label: "Mapbox" },
  { value: "esri", label: "ESRI" },
  { value: "tms", label: "TMS" },
  { value: "wms", label: "WMS (Cologne 2022)" },
  { value: "wms-koeln-2024", label: "WMS (Cologne 2024 RGB)" },
  { value: "wms-nrw", label: "WMS (NRW DOP RGB)" },
  { value: "oam", label: "OAM (HOT)" },
  { value: "google", label: "Google Maps" },
];

const WMS_PROVIDER_VALUES: MapProvider[] = ["wms", "wms-koeln-2024", "wms-nrw"];

interface MapProviderSelectorProps {
  value: MapProvider;
  onChange: (provider: MapProvider) => void;
  className?: string;
  allowedProviders?: MapProvider[];
}

export const MapProviderSelector: React.FC<MapProviderSelectorProps> = ({
  value,
  onChange,
  className = '',
  allowedProviders,
}) => {
  const providers = allowedProviders
    ? ALL_PROVIDERS.filter(provider => allowedProviders.includes(provider.value))
    : ALL_PROVIDERS.filter(provider => {
        // Keep the primary list compact; extra WMS sources appear in the imagery dropdown.
        return !WMS_PROVIDER_VALUES.includes(provider.value) || provider.value === "wms";
      });

  const showWmsImagery = isWmsProvider(value) && (
    !allowedProviders || WMS_PROVIDER_VALUES.some(provider => allowedProviders.includes(provider) || allowedProviders.includes("wms"))
  );

  return (
    <div className={className}>
      <h3 className="text-xs font-semibold text-gray-700 mb-2 flex items-center">
        <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full mr-1.5 animate-pulse"></span>
        Map Provider
      </h3>
      <div className="relative">
        <select
          id="mapProvider"
          value={isWmsProvider(value) ? "wms" : value}
          onChange={(e) => onChange(e.target.value as MapProvider)}
          className="block w-full rounded-md bg-white/80 backdrop-blur-sm border border-gray-300/60 text-gray-800 placeholder-gray-500 focus:border-green-400 focus:ring-1 focus:ring-green-400/20 transition-all duration-300 p-2 pl-8 appearance-none text-sm cursor-pointer"
        >
          {providers.map(provider => (
            <option key={provider.value} value={provider.value} className="bg-white">
              {provider.label}
            </option>
          ))}
        </select>
        <div className="absolute inset-y-0 left-0 flex items-center pl-2 pointer-events-none">
            {value === "geobase" ? (
            <img src="/geoai-live/favicon-16x16.png" alt="Geobase" className="w-3 h-3" />
          ) : value === "esri" || value === "tms" ? (
            <span className="text-gray-500 text-xs">🌍</span>
          ) : isWmsProvider(value) ? (
            <span className="text-gray-500 text-xs">🗺️</span>
          ) : value === "oam" ? (
            <span className="text-gray-500 text-xs">✈️</span>
          ) : value === "google" ? (
            <span className="text-gray-500 text-xs">G</span>
          ) : (
            <span className="text-gray-500 text-xs">🛰️</span>
          )}
        </div>
      </div>
      {showWmsImagery && (
        <div className="mt-2">
          <label htmlFor="wmsImagery" className="block text-xs font-semibold text-gray-700 mb-1">
            WMS imagery
          </label>
          <select
            id="wmsImagery"
            value={value}
            onChange={(e) => onChange(e.target.value as MapProvider)}
            className="block w-full rounded-md bg-white/80 backdrop-blur-sm border border-gray-300/60 text-gray-800 focus:border-green-400 focus:ring-1 focus:ring-green-400/20 transition-all duration-300 p-2 text-sm cursor-pointer"
          >
            <option value="wms">Cologne TrueDOP 2022</option>
            <option value="wms-koeln-2024">Cologne TrueDOP 2024 RGB</option>
            <option value="wms-nrw">Geobasis NRW DOP RGB</option>
          </select>
        </div>
      )}
    </div>
  );
};
