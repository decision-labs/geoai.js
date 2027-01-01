import { describe, expect, it, beforeAll } from "vitest";
import { geoai } from "@/geoai";
import { mapboxParams, geobaseParams, polygon, quadrants } from "./constants";
import { GeoRawImage } from "@/types/images/GeoRawImage";
import { ZeroShotObjectDetection } from "@/models/zero_shot_object_detection";
import { geoJsonToGist } from "./utils/saveToGist";

describe("geoai.zeroShotObjectDetection - OWL-ViT", () => {
  let owlvitInstance: ZeroShotObjectDetection;

  beforeAll(async () => {
    // Initialize OWL-ViT instance for reuse across tests
    owlvitInstance = await geoai.pipeline(
      [
        {
          task: "zero-shot-object-detection",
          modelId: "Xenova/owlvit-base-patch32",
        },
      ],
      mapboxParams
    );
  });

  it("should initialize a zero-shot object detection pipeline", async () => {
    const instance = await geoai.pipeline(
      [
        {
          task: "zero-shot-object-detection",
          modelId: "Xenova/owlvit-base-patch32",
        },
      ],
      mapboxParams
    );

    expect(instance).toBeInstanceOf(ZeroShotObjectDetection);
    expect(instance.inference).toBeDefined();
    expect(instance.inference).not.toBeNull();
  });

  it("should reuse the same instance for the same model", async () => {
    const instance1 = await geoai.pipeline(
      [
        {
          task: "zero-shot-object-detection",
          modelId: "Xenova/owlvit-base-patch32",
        },
      ],
      mapboxParams
    );
    const instance2 = await geoai.pipeline(
      [
        {
          task: "zero-shot-object-detection",
          modelId: "Xenova/owlvit-base-patch32",
        },
      ],
      mapboxParams
    );

    expect(instance1).toBe(instance2);
    expect(instance1.inference).toBe(instance2.inference);
  });

  it("should create new instances for different configurations", async () => {
    const instance1 = await geoai.pipeline(
      [
        {
          task: "zero-shot-object-detection",
          modelId: "Xenova/owlvit-base-patch32",
        },
      ],
      mapboxParams
    );
    const instance2 = await geoai.pipeline(
      [
        {
          task: "zero-shot-object-detection",
          modelId: "Xenova/owlvit-base-patch32",
        },
      ],
      geobaseParams
    );
    expect(instance1).not.toBe(instance2);
  });

  it("should throw exceptions for invalid model parameters", async () => {
    const invalidOptions = [
      { revision: "invalid_revision" },
      { subfolder: "invalid_subfolder" },
      { model_file_name: "invalid_model_file_name" },
      { device: "invalid_device" },
    ];

    for (const options of invalidOptions) {
      try {
        await geoai.pipeline(
          [
            {
              task: "zero-shot-object-detection",
              modelId: "onnx-community/grounding-dino-tiny-ONNX",
              modelParams: options,
            },
          ],
          mapboxParams
        );
      } catch (error) {
        expect(error).toBeInstanceOf(Error);
        expect(error.message).toMatch(
          /Unsupported device|Could not locate file|Unauthorized access to file/
        );
      }
    }
  });

  it("should initialize when Transformers.js v4 ignores an unknown dtype", async () => {
    const instance = await geoai.pipeline(
      [
        {
          task: "zero-shot-object-detection",
          modelId: "onnx-community/grounding-dino-tiny-ONNX",
          modelParams: { dtype: "invalid_dtype" },
        },
      ],
      mapboxParams
    );

    expect(instance).toBeInstanceOf(ZeroShotObjectDetection);
    expect(instance).toBeDefined();
  });

  it("should process polygons and detect multiple object types with OWL-ViT", async () => {
    const text = ["tree", "car", "vehicle", "building", "road", "person"];

    for (const [, polygon] of Object.entries(quadrants)) {
      const results = await owlvitInstance.inference({
        inputs: { polygon, classLabel: text },
      });
      const result = Array.isArray(results) ? results[0] : results;

      // Validate GeoJSON structure
      expect(result.detections).toBeDefined();
      expect(result.detections.type).toBe("FeatureCollection");
      expect(Array.isArray(result.detections.features)).toBe(true);

      // Validate image data
      expect(result.geoRawImage).toBeInstanceOf(GeoRawImage);
      expect(result.geoRawImage.data).toBeDefined();
      expect(result.geoRawImage.width).toBeGreaterThan(0);
      expect(result.geoRawImage.height).toBeGreaterThan(0);

      // Save output to gist
      await geoJsonToGist({
        content: result.detections,
        fileName: "zeroShotODOwlVitMapbox.geojson",
        description:
          "result zeroShotObjectDetection - should process polygons and detect multiple object types with OWL-ViT",
      });
    }
  });

  it("should process geobase source polygons with OWL-ViT", async () => {
    const text = ["tree", "car", "vehicle", "building", "road", "person"];
    const results = await owlvitInstance.inference({
      inputs: { polygon, classLabel: text },
    });
    const result = Array.isArray(results) ? results[0] : results;

    // Validate GeoJSON structure
    expect(result.detections).toBeDefined();
    expect(result.detections.type).toBe("FeatureCollection");
    expect(Array.isArray(result.detections.features)).toBe(true);

    // Validate image data
    expect(result.geoRawImage).toBeInstanceOf(GeoRawImage);
    expect(result.geoRawImage.data).toBeDefined();
    expect(result.geoRawImage.width).toBeGreaterThan(0);
    expect(result.geoRawImage.height).toBeGreaterThan(0);

    // Save output to gist
    await geoJsonToGist({
      content: result.detections,
      fileName: "zeroShotODOwlVitGeobase.geojson",
      description:
        "result zeroShotObjectDetection - should process geobase source polygons with OWL-ViT",
    });
  });
});

describe("geoai.zeroShotObjectDetection - Grounding DINO", () => {
  let groundingDinoInstance: ZeroShotObjectDetection;

  beforeAll(async () => {
    // Initialize Grounding DINO instance for reuse across tests
    groundingDinoInstance = await geoai.pipeline(
      [
        {
          task: "zero-shot-object-detection",
          modelId: "onnx-community/grounding-dino-tiny-ONNX",
          modelParams: { cache_dir: "./cache" },
        },
      ],
      mapboxParams
    );
  });

  it("should process polygons and detect objects with Grounding DINO", async () => {
    const text = ["tree."];

    for (const [, polygon] of Object.entries(quadrants)) {
      const results = await groundingDinoInstance.inference({
        inputs: { polygon, classLabel: text },
      });
      const result = Array.isArray(results) ? results[0] : results;

      // Validate GeoJSON structure
      expect(result.detections).toBeDefined();
      expect(result.detections.type).toBe("FeatureCollection");
      expect(Array.isArray(result.detections.features)).toBe(true);

      // Validate image data
      expect(result.geoRawImage).toBeInstanceOf(GeoRawImage);
      expect(result.geoRawImage.data).toBeDefined();
      expect(result.geoRawImage.width).toBeGreaterThan(0);
      expect(result.geoRawImage.height).toBeGreaterThan(0);

      // Save output to gist
      await geoJsonToGist({
        content: result.detections,
        fileName: "zeroShotODGroundingDino.geojson",
        description:
          "result zeroShotObjectDetection - should process polygons and detect objects with Grounding DINO",
      });
    }
  });
});
