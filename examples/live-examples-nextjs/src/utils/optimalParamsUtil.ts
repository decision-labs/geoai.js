// Map of provider + task to optimum zoom level
const mapZoomLookup: Record<string, number> = {
  "geobase:object-detection": 20,
  "geobase:building-detection": 18,
  "geobase:car-detection": 21,
  "geobase:ship-detection": 20,
  "geobase:solar-panel-detection": 21,
  "geobase:oil-storage-tank-detection": 15,
  "geobase:land-cover-classification": 19,
  "geobase:wetland-segmentation": 17,
  "geobase:building-footprint-segmentation": 15,
  "geobase:zero-shot-object-detection": 20,
  "geobase:mask-generation": 19,
  "geobase:oriented-object-detection": 21,
  "wms:object-detection": 18,
  "wms:building-detection": 17,
  "wms:car-detection": 20,
  "wms-nrw:object-detection": 18,
  "wms-nrw:building-detection": 17,
  "wms-nrw:car-detection": 20,
  "wms-koeln-2024:object-detection": 18,
  "wms-koeln-2024:building-detection": 17,
  "wms-koeln-2024:car-detection": 20,
  "oam:object-detection": 16,
  "oam:building-detection": 16,
  "oam:car-detection": 18,
};

const PROVIDER_ZOOM_FALLBACK: Record<string, string> = {
  tms: 'esri',
  wms: 'esri',
  'wms-nrw': 'wms',
  'wms-koeln-2024': 'wms',
  oam: 'esri',
  google: 'mapbox',
};

export const getOptimumZoom = (task: string, provider: string): number | null => {
  const key = `${provider}:${task}`;
  if (mapZoomLookup[key] != null) {
    return mapZoomLookup[key];
  }
  const fallbackProvider = PROVIDER_ZOOM_FALLBACK[provider];
  if (fallbackProvider) {
    return mapZoomLookup[`${fallbackProvider}:${task}`] ?? null;
  }
  return null;
};
