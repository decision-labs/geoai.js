/**
 * Backward-compatible re-exports. Shared WMS fixtures live in `./wmsFixtures`.
 * Live tests default to the Cologne 2022 WMS; NRW constants remain available.
 */
export {
  NRW_DOP_WMS_URL,
  NRW_DOP_LAYER,
  NRW_DOP_ATTRIBUTION,
  wmsNrwDopParams,
  polygonCologne,
  NRW_DOP_MAP_TILE_URL,
  COLOGNE_MAP_CENTER,
  NRW_INFERENCE_ZOOM,
  KOELN_DOP_2022_WMS_URL,
  KOELN_DOP_2022_LAYER,
  KOELN_DOP_2022_ATTRIBUTION,
  KOELN_DOP_2024_WMS_URL,
  KOELN_DOP_2024_LAYER,
  KOELN_DOP_2024_ATTRIBUTION,
  wmsKoelnDop2022Params,
  wmsKoelnDop2024Params,
  wmsLiveDopParams,
  LIVE_WMS_FALLBACKS,
  KOELN_DOP_2022_MAP_TILE_URL,
} from "./wmsFixtures";
