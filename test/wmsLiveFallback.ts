import type { WmsParams } from "@/core/types";
import { Wms } from "../src/data_providers/wms";
import { GeoRawImage } from "../src/types/images/GeoRawImage";
import { LIVE_WMS_FALLBACKS, polygonCologne } from "./wmsFixtures";

/** Per-source cap so a hung public WMS host fails over instead of stalling the suite. */
export const LIVE_WMS_ATTEMPT_TIMEOUT_MS = 15_000;

const NETWORK_ERROR_RE =
  /ConnectTimeoutError|UND_ERR_CONNECT_TIMEOUT|ETIMEDOUT|ECONNREFUSED|ECONNRESET|ENOTFOUND|EAI_AGAIN|ENETUNREACH|EHOSTUNREACH|fetch failed|network|socket hang up|aborted|AbortError|timeout/i;

export type LiveWmsAttempt = {
  params: WmsParams;
  error: unknown;
  networkError: boolean;
};

export class LiveWmsFallbackError extends Error {
  readonly attempts: LiveWmsAttempt[];

  constructor(message: string, attempts: LiveWmsAttempt[]) {
    super(message);
    this.name = "LiveWmsFallbackError";
    this.attempts = attempts;
  }
}

let cachedLiveParams: WmsParams | undefined;

function collectErrorText(error: unknown, depth = 0): string {
  if (depth > 5 || error == null) {
    return "";
  }

  if (error instanceof Error) {
    const code =
      "code" in error && typeof error.code === "string" ? error.code : "";
    return [
      error.name,
      error.message,
      code,
      collectErrorText(error.cause, depth + 1),
    ]
      .filter(Boolean)
      .join(" ");
  }

  return String(error);
}

/** True for connect/timeout/DNS failures from public WMS hosts. */
export function isWmsNetworkError(error: unknown): boolean {
  return NETWORK_ERROR_RE.test(collectErrorText(error));
}

function summarizeAttempts(attempts: LiveWmsAttempt[]): string {
  return attempts
    .map(attempt => {
      const kind = attempt.networkError ? "network" : "error";
      const detail =
        attempt.error instanceof Error
          ? attempt.error.message
          : String(attempt.error);
      return `${attempt.params.layers} (${kind}: ${detail})`;
    })
    .join("; ");
}

export function liveWmsAttemptOrder(
  sources: WmsParams[] = LIVE_WMS_FALLBACKS
): WmsParams[] {
  if (!cachedLiveParams) {
    return sources;
  }

  return [
    cachedLiveParams,
    ...sources.filter(source => source.layers !== cachedLiveParams?.layers),
  ];
}

export async function withAttemptTimeout<T>(
  run: () => Promise<T>,
  timeoutMs = LIVE_WMS_ATTEMPT_TIMEOUT_MS,
  label = "live WMS request"
): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;

  try {
    return await Promise.race([
      run(),
      new Promise<T>((_, reject) => {
        timer = setTimeout(() => {
          const error = new Error(`${label} timed out after ${timeoutMs}ms`);
          error.name = "TimeoutError";
          reject(error);
        }, timeoutMs);
      }),
    ]);
  } finally {
    if (timer) {
      clearTimeout(timer);
    }
  }
}

/**
 * Try live Cologne/NRW WMS sources in order. Network timeouts skip to the next
 * host; a source is used as soon as the live request succeeds.
 */
export async function withLiveWmsFallback<T>(
  run: (params: WmsParams) => Promise<T>,
  sources: WmsParams[] = LIVE_WMS_FALLBACKS,
  timeoutMs?: number
): Promise<{ result: T; params: WmsParams; attempts: LiveWmsAttempt[] }> {
  const attempts: LiveWmsAttempt[] = [];

  for (const params of liveWmsAttemptOrder(sources)) {
    try {
      const result =
        timeoutMs == null
          ? await run(params)
          : await withAttemptTimeout(
              () => run(params),
              timeoutMs,
              `WMS ${params.layers}`
            );
      cachedLiveParams = params;
      return { result, params, attempts };
    } catch (error) {
      attempts.push({
        params,
        error,
        networkError: isWmsNetworkError(error),
      });
    }
  }

  const allNetwork =
    attempts.length > 0 && attempts.every(attempt => attempt.networkError);
  const message = allNetwork
    ? `All live WMS sources were unreachable: ${summarizeAttempts(attempts)}`
    : `All live WMS fallbacks failed: ${summarizeAttempts(attempts)}`;

  throw new LiveWmsFallbackError(message, attempts);
}

export async function getLiveWmsImage(
  polygon: GeoJSON.Feature = polygonCologne,
  zoomLevel = 17
): Promise<{ image: GeoRawImage; params: WmsParams; wms: Wms }> {
  const { result, params } = await withLiveWmsFallback(
    async source => {
      const wms = new Wms({
        baseUrl: source.baseUrl,
        layers: source.layers,
        version: source.version,
        crs: source.crs,
        attribution: source.attribution,
      });
      const image = (await wms.getImage(
        polygon,
        undefined,
        undefined,
        zoomLevel
      )) as GeoRawImage;
      return { image, wms };
    },
    LIVE_WMS_FALLBACKS,
    LIVE_WMS_ATTEMPT_TIMEOUT_MS
  );

  return { image: result.image, params, wms: result.wms };
}

export function createWmsFromParams(params: WmsParams): Wms {
  return new Wms({
    baseUrl: params.baseUrl,
    layers: params.layers,
    version: params.version,
    crs: params.crs,
    attribution: params.attribution,
  });
}

/** Reset cached source between unit tests. */
export function resetLiveWmsFallbackCache(): void {
  cachedLiveParams = undefined;
}
