import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Camera, RotateCcw, Check, Loader2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useFaceApi } from "@/hooks/useFaceApi";

interface FaceCaptureProps {
  onComplete: (descriptor: number[], snapshotBase64: string) => void;
}

export default function FaceCapture({ onComplete }: FaceCaptureProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const detectIntervalRef = useRef<number | null>(null);

  const { isLoaded, isLoading, loadModels, detectAndDescribe, hasFace } = useFaceApi();

  const [cameraReady, setCameraReady] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [faceDetected, setFaceDetected] = useState(false);
  const [captures, setCaptures] = useState<{ image: string; descriptor: number[] }[]>([]);
  const [isCapturing, setIsCapturing] = useState(false);

  const REQUIRED_CAPTURES = 3;

  // Initialize camera + models
  useEffect(() => {
    let cancelled = false;

    async function init() {
      try {
        await loadModels();

        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
        });

        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        streamRef.current = stream;

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
          setCameraReady(true);
        }
      } catch (err: any) {
        if (!cancelled) {
          setCameraError(
            err.name === "NotAllowedError"
              ? "Permissão de câmera negada. Habilite nas configurações do navegador."
              : "Erro ao acessar a câmera. Verifique se ela está conectada."
          );
        }
      }
    }

    init();

    return () => {
      cancelled = true;
      if (detectIntervalRef.current) clearInterval(detectIntervalRef.current);
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, [loadModels]);

  // Continuous face detection
  useEffect(() => {
    if (!cameraReady || !isLoaded) return;

    detectIntervalRef.current = window.setInterval(async () => {
      if (videoRef.current) {
        const detected = await hasFace(videoRef.current);
        setFaceDetected(detected);
      }
    }, 500);

    return () => {
      if (detectIntervalRef.current) clearInterval(detectIntervalRef.current);
    };
  }, [cameraReady, isLoaded, hasFace]);

  const capturePhoto = useCallback(async () => {
    if (!videoRef.current || !canvasRef.current || isCapturing) return;

    setIsCapturing(true);

    try {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(video, 0, 0);

      const descriptor = await detectAndDescribe(canvas);

      if (!descriptor) {
        setIsCapturing(false);
        return;
      }

      const imageBase64 = canvas.toDataURL("image/jpeg", 0.85);

      const newCapture = {
        image: imageBase64,
        descriptor: Array.from(descriptor),
      };

      setCaptures((prev) => {
        const updated = [...prev, newCapture];

        if (updated.length === REQUIRED_CAPTURES) {
          // Compute average descriptor
          const avg = new Array(128).fill(0);
          for (const c of updated) {
            for (let i = 0; i < 128; i++) {
              avg[i] += c.descriptor[i];
            }
          }
          for (let i = 0; i < 128; i++) {
            avg[i] /= REQUIRED_CAPTURES;
          }

          // Use first capture as snapshot
          const snapshotRaw = updated[0].image.split(",")[1];
          onComplete(avg, snapshotRaw);
        }

        return updated;
      });
    } finally {
      setIsCapturing(false);
    }
  }, [isCapturing, detectAndDescribe, onComplete]);

  const removeCapture = (index: number) => {
    setCaptures((prev) => prev.filter((_, i) => i !== index));
  };

  const resetAll = () => {
    setCaptures([]);
  };

  // Error state
  if (cameraError) {
    return (
      <div className="flex flex-col items-center gap-4 p-8 border-2 border-dashed border-red-300 rounded-2xl bg-red-50">
        <AlertCircle size={48} className="text-red-500" />
        <p className="text-center text-red-700 font-medium">{cameraError}</p>
      </div>
    );
  }

  const isDone = captures.length >= REQUIRED_CAPTURES;

  return (
    <div className="space-y-6">
      <p className="text-sm text-black/60 text-center">
        Posicione seu rosto no centro e tire {REQUIRED_CAPTURES} fotos para cadastro facial
      </p>

      {/* Progress */}
      <div className="flex justify-center gap-3">
        {Array.from({ length: REQUIRED_CAPTURES }).map((_, i) => (
          <motion.div
            key={i}
            className={`w-3 h-3 rounded-full transition-colors ${
              i < captures.length ? "bg-black" : "bg-black/15"
            }`}
            animate={i < captures.length ? { scale: [1, 1.3, 1] } : {}}
            transition={{ duration: 0.3 }}
          />
        ))}
      </div>

      {/* Camera viewport */}
      <div className="relative mx-auto w-full max-w-sm aspect-[3/4] rounded-2xl overflow-hidden bg-black/5">
        {/* Loading overlay */}
        {(!cameraReady || !isLoaded) && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 z-20 bg-white">
            <Loader2 size={32} className="animate-spin text-black/40" />
            <p className="text-sm text-black/50">
              {isLoading ? "Carregando modelos de IA..." : "Iniciando câmera..."}
            </p>
          </div>
        )}

        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="w-full h-full object-cover"
          style={{ transform: "scaleX(-1)" }}
        />

        {/* Face guide oval */}
        <div className="absolute inset-0 z-10 pointer-events-none">
          <svg viewBox="0 0 300 400" className="w-full h-full">
            <defs>
              <mask id="faceMask">
                <rect width="300" height="400" fill="white" />
                <ellipse cx="150" cy="180" rx="90" ry="120" fill="black" />
              </mask>
            </defs>
            <rect width="300" height="400" fill="rgba(0,0,0,0.35)" mask="url(#faceMask)" />
            <ellipse
              cx="150"
              cy="180"
              rx="90"
              ry="120"
              fill="none"
              stroke={faceDetected ? "#22c55e" : "rgba(255,255,255,0.5)"}
              strokeWidth="3"
              strokeDasharray={faceDetected ? "0" : "8 4"}
            />
          </svg>
        </div>

        {/* Detection indicator */}
        {cameraReady && isLoaded && (
          <motion.div
            className={`absolute top-3 left-3 z-20 px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 ${
              faceDetected
                ? "bg-green-500 text-white"
                : "bg-white/80 text-black/60 backdrop-blur"
            }`}
            animate={faceDetected ? { scale: [1, 1.05, 1] } : {}}
            transition={{ duration: 0.5, repeat: faceDetected ? Infinity : 0, repeatDelay: 1 }}
          >
            <div className={`w-2 h-2 rounded-full ${faceDetected ? "bg-white" : "bg-black/30"}`} />
            {faceDetected ? "Rosto detectado" : "Posicione o rosto"}
          </motion.div>
        )}

        {/* Done overlay */}
        {isDone && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-white/90 backdrop-blur"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", damping: 12 }}
            >
              <Check size={64} className="text-green-600" />
            </motion.div>
            <p className="font-bold mt-4 text-lg">Captura concluída!</p>
            <p className="text-black/60 text-sm mt-1">{REQUIRED_CAPTURES} fotos registradas</p>
          </motion.div>
        )}
      </div>

      {/* Hidden canvas for capture */}
      <canvas ref={canvasRef} className="hidden" />

      {/* Capture button */}
      {!isDone && (
        <div className="flex justify-center">
          <Button
            onClick={capturePhoto}
            disabled={!faceDetected || isCapturing || !isLoaded}
            className="bg-black text-white hover:bg-black/80 px-8 py-3 rounded-full flex items-center gap-2"
          >
            {isCapturing ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <Camera size={18} />
            )}
            Capturar Foto ({captures.length + 1}/{REQUIRED_CAPTURES})
          </Button>
        </div>
      )}

      {/* Thumbnails */}
      {captures.length > 0 && (
        <div className="flex justify-center gap-3">
          <AnimatePresence>
            {captures.map((cap, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="relative group"
              >
                <img
                  src={cap.image}
                  alt={`Captura ${i + 1}`}
                  className="w-20 h-20 rounded-lg object-cover border-2 border-black/10"
                  style={{ transform: "scaleX(-1)" }}
                />
                {!isDone && (
                  <button
                    onClick={() => removeCapture(i)}
                    className="absolute -top-2 -right-2 w-5 h-5 bg-black text-white rounded-full flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    ×
                  </button>
                )}
                <div className="absolute bottom-1 right-1 w-5 h-5 bg-black text-white rounded-full flex items-center justify-center text-[10px] font-bold">
                  {i + 1}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Reset button */}
      {isDone && (
        <div className="flex justify-center">
          <Button variant="outline" onClick={resetAll} className="flex items-center gap-2">
            <RotateCcw size={16} />
            Refazer capturas
          </Button>
        </div>
      )}
    </div>
  );
}
