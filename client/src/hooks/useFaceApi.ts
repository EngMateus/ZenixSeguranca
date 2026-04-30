import { useState, useCallback, useRef } from "react";
import * as faceapi from "face-api.js";

const MODEL_URL = "https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model";

export function useFaceApi() {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const loadedRef = useRef(false);

  const loadModels = useCallback(async () => {
    if (loadedRef.current) return;
    if (isLoading) return;
    setIsLoading(true);

    try {
      await Promise.all([
        faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
        faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
        faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
      ]);
      loadedRef.current = true;
      setIsLoaded(true);
    } catch (error) {
      console.error("Erro ao carregar modelos face-api:", error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, [isLoading]);

  const detectAndDescribe = useCallback(
    async (
      videoOrCanvas: HTMLVideoElement | HTMLCanvasElement
    ): Promise<Float32Array | null> => {
      if (!loadedRef.current) return null;

      const detection = await faceapi
        .detectSingleFace(videoOrCanvas, new faceapi.TinyFaceDetectorOptions({ inputSize: 320, scoreThreshold: 0.5 }))
        .withFaceLandmarks()
        .withFaceDescriptor();

      return detection?.descriptor ?? null;
    },
    []
  );

  const hasFace = useCallback(
    async (videoOrCanvas: HTMLVideoElement | HTMLCanvasElement): Promise<boolean> => {
      if (!loadedRef.current) return false;

      const detection = await faceapi.detectSingleFace(
        videoOrCanvas,
        new faceapi.TinyFaceDetectorOptions({ inputSize: 160, scoreThreshold: 0.5 })
      );

      return !!detection;
    },
    []
  );

  return { isLoaded, isLoading, loadModels, detectAndDescribe, hasFace };
}
