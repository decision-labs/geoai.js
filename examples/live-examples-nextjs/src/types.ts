export type MapProvider =
  | "geobase"
  | "mapbox"
  | "esri"
  | "tms"
  | "wms"
  | "wms-nrw"
  | "wms-koeln-2024"
  | "oam"
  | "google";

export function isWmsProvider(provider: MapProvider): boolean {
  return provider === "wms" || provider === "wms-nrw" || provider === "wms-koeln-2024";
}
