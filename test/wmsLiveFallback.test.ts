import { beforeEach, describe, expect, it } from "vitest";
import type { WmsParams } from "@/core/types";
import {
  isWmsNetworkError,
  LiveWmsFallbackError,
  resetLiveWmsFallbackCache,
  withLiveWmsFallback,
} from "./wmsLiveFallback";
import { LIVE_WMS_FALLBACKS } from "./wmsFixtures";

const cologne2022 = LIVE_WMS_FALLBACKS[0];
const cologne2024 = LIVE_WMS_FALLBACKS[1];
const nrw = LIVE_WMS_FALLBACKS[2];

function timeoutError(): Error {
  const error = new Error("Connect Timeout Error");
  error.name = "ConnectTimeoutError";
  (error as NodeJS.ErrnoException).code = "UND_ERR_CONNECT_TIMEOUT";
  return error;
}

describe("live WMS fallback", () => {
  beforeEach(() => {
    resetLiveWmsFallbackCache();
  });

  it("treats connect timeout errors as network failures", () => {
    expect(isWmsNetworkError(timeoutError())).toBe(true);
    expect(isWmsNetworkError(new Error("Layer not defined"))).toBe(false);
  });

  it("uses Cologne 2022 when the preferred source succeeds", async () => {
    const tried: string[] = [];
    const { result, params } = await withLiveWmsFallback(async source => {
      tried.push(source.layers);
      return `ok:${source.layers}`;
    });

    expect(tried).toEqual(["luftbild_2022"]);
    expect(params.layers).toBe(cologne2022.layers);
    expect(result).toBe("ok:luftbild_2022");
  });

  it("falls back after a timeout without using neighboring-state services", async () => {
    const tried: string[] = [];
    const { result, params } = await withLiveWmsFallback(async source => {
      tried.push(source.baseUrl);
      if (source.layers === cologne2022.layers) {
        throw timeoutError();
      }
      return `ok:${source.layers}`;
    });

    expect(tried).toEqual([cologne2022.baseUrl, cologne2024.baseUrl]);
    expect(params.layers).toBe(cologne2024.layers);
    expect(result).toBe("ok:luftbilder_24");
    expect(tried.join(" ")).not.toMatch(/niedersachsen|hessen|rlp/i);
  });

  it("keeps NRW in the chain when earlier Cologne hosts time out", async () => {
    const { params } = await withLiveWmsFallback(async source => {
      if (source.layers !== nrw.layers) {
        throw timeoutError();
      }
      return source.layers;
    });

    expect(params.layers).toBe("nw_dop_rgb");
  });

  it("does not fail the suite solely because NRW times out", async () => {
    const { params } = await withLiveWmsFallback(async (source: WmsParams) => {
      if (source.layers === nrw.layers) {
        throw timeoutError();
      }
      return source.layers;
    });

    expect(params.layers).toBe("luftbild_2022");
  });

  it("fails only after every fallback is unreachable", async () => {
    await expect(
      withLiveWmsFallback(async () => {
        throw timeoutError();
      })
    ).rejects.toSatisfy((error: unknown) => {
      expect(error).toBeInstanceOf(LiveWmsFallbackError);
      const fallbackError = error as LiveWmsFallbackError;
      expect(fallbackError.attempts).toHaveLength(3);
      expect(
        fallbackError.attempts.every(attempt => attempt.networkError)
      ).toBe(true);
      expect(fallbackError.message).toMatch(/unreachable/i);
      return true;
    });
  });

  it("falls back when a source hangs past the attempt timeout", async () => {
    const { withAttemptTimeout } = await import("./wmsLiveFallback");
    await expect(
      withAttemptTimeout(() => new Promise(() => undefined), 20, "hung WMS")
    ).rejects.toThrow(/timed out after 20ms/);
  });

  it("fails when every fallback errors for a non-timeout reason", async () => {
    await expect(
      withLiveWmsFallback(async source => {
        throw new Error(`Layer ${source.layers} rejected`);
      })
    ).rejects.toSatisfy((error: unknown) => {
      expect(error).toBeInstanceOf(LiveWmsFallbackError);
      const fallbackError = error as LiveWmsFallbackError;
      expect(
        fallbackError.attempts.every(attempt => !attempt.networkError)
      ).toBe(true);
      expect(fallbackError.message).toMatch(/All live WMS fallbacks failed/);
      return true;
    });
  });
});
