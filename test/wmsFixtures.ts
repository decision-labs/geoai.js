import type { WmsParams } from "@/core/types";

/** City of Cologne TrueDOP 2022 RGB — public WMS, currently reachable fallback. */
export const KOELN_DOP_2022_WMS_URL =
  "https://geoportal.stadt-koeln.de/arcgis/services/luftbilder/luftbild_2022/ImageServer/WMSServer";

export const KOELN_DOP_2022_LAYER = "luftbild_2022";

export const KOELN_DOP_2022_ATTRIBUTION = "© Stadt Köln, dl-de/zero-2.0";

/** City of Cologne TrueDOP 2024 RGB. Parent `luftbilder_2024_23` is color-infrared. */
export const KOELN_DOP_2024_WMS_URL =
  "https://geoportal.stadt-koeln.de/wss/service/luftbilder_2024_wms/guest";

export const KOELN_DOP_2024_LAYER = "luftbilder_24";

export const KOELN_DOP_2024_ATTRIBUTION = "© Stadt Köln, dl-de/zero-2.0";

/** Geobasis NRW digital orthophotos (DOP) — public WMS, no API key. */
export const NRW_DOP_WMS_URL = "https://www.wms.nrw.de/geobasis/wms_nw_dop";

export const NRW_DOP_LAYER = "nw_dop_rgb";

export const NRW_DOP_ATTRIBUTION =
  "© Geobasis NRW / Bezirksregierung Köln (Digitale Orthophotos)";

export const wmsKoelnDop2022Params: WmsParams = {
  provider: "wms",
  baseUrl: KOELN_DOP_2022_WMS_URL,
  layers: KOELN_DOP_2022_LAYER,
  version: "1.3.0",
  crs: "EPSG:3857",
  attribution: KOELN_DOP_2022_ATTRIBUTION,
};

export const wmsKoelnDop2024Params: WmsParams = {
  provider: "wms",
  baseUrl: KOELN_DOP_2024_WMS_URL,
  layers: KOELN_DOP_2024_LAYER,
  version: "1.3.0",
  crs: "EPSG:3857",
  attribution: KOELN_DOP_2024_ATTRIBUTION,
};

export const wmsNrwDopParams: WmsParams = {
  provider: "wms",
  baseUrl: NRW_DOP_WMS_URL,
  layers: NRW_DOP_LAYER,
  version: "1.3.0",
  crs: "EPSG:3857",
  attribution: NRW_DOP_ATTRIBUTION,
};

/**
 * Live WMS fallback order for the Cologne polygon.
 * Neighboring-state services are omitted because they return blank imagery here.
 */
export const LIVE_WMS_FALLBACKS: WmsParams[] = [
  wmsKoelnDop2022Params,
  wmsKoelnDop2024Params,
  wmsNrwDopParams,
];

/** Default live WMS for integration tests — Cologne 2022 covers `polygonCologne`. */
export const wmsLiveDopParams: WmsParams = wmsKoelnDop2022Params;

/** Small polygon in central Cologne for orthophoto smoke tests. */
export const polygonCologne = {
  type: "Feature",
  properties: {},
  geometry: {
    coordinates: [
      [
        [6.9585, 50.9415],
        [6.957, 50.9415],
        [6.957, 50.9405],
        [6.9585, 50.9405],
        [6.9585, 50.9415],
      ],
    ],
    type: "Polygon",
  },
} as GeoJSON.Feature;

function buildMapTileUrl(baseUrl: string, layer: string): string {
  return `${baseUrl}?SERVICE=WMS&REQUEST=GetMap&VERSION=1.3.0&LAYERS=${layer}&STYLES=&FORMAT=image%2Fpng&WIDTH=256&HEIGHT=256&CRS=EPSG%3A3857&BBOX={bbox-epsg-3857}`;
}

/** MapLibre raster source template — same GetMap params as GeoAI WMS provider. */
export const KOELN_DOP_2022_MAP_TILE_URL = buildMapTileUrl(
  KOELN_DOP_2022_WMS_URL,
  KOELN_DOP_2022_LAYER
);

export const NRW_DOP_MAP_TILE_URL = buildMapTileUrl(
  NRW_DOP_WMS_URL,
  NRW_DOP_LAYER
);

export const COLOGNE_MAP_CENTER: [number, number] = [6.958, 50.941];

export const NRW_INFERENCE_ZOOM = 17;
