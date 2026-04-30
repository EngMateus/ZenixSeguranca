import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Camera, Loader2, AlertCircle, ArrowLeft, MapPin, Store, CheckCircle, XCircle, Sun, Moon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useFaceApi } from "@/hooks/useFaceApi";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";
import { useTheme } from "@/contexts/ThemeContext";
import MarketTotem from "./MarketTotem";

// Fictional autonomous markets per city
const MARKETS_BY_CITY: Record<string, { name: string; address: string; hours: string }[]> = {
  default: [
    { name: "MiniBox Express - Centro", address: "Rua Principal, 100", hours: "24h" },
    { name: "AutoMarket Smart", address: "Av. Brasil, 500", hours: "6h - 23h" },
    { name: "GoShop Autônomo", address: "Rua das Flores, 42", hours: "24h" },
  ],
};

function getMarketsForCity(city: string) {
  return MARKETS_BY_CITY[city] ?? MARKETS_BY_CITY.default;
}

type ScanState = "initializing" | "scanning" | "found" | "not-found";

export default function FaceLogin() {
  const [, navigate] = useLocation();
  const { theme, toggleTheme } = useTheme();
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const scanIntervalRef = useRef<number | null>(null);

  const { isLoaded, isLoading, loadModels, detectAndDescribe } = useFaceApi();
  const recognizeMutation = trpc.clients.recognizeFace.useMutation();

  const [state, setState] = useState<ScanState>("initializing");
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [foundClient, setFoundClient] = useState<{
    id: number;
    fullName: string;
    city: string;
    state: string;
    profilePhotoUrl: string | null;
    faceSnapshotUrl: string | null;
    approvalStatus: string;
  } | null>(null);
  const [scanCount, setScanCount] = useState(0);
  const [selectedMarket, setSelectedMarket] = useState<{ name: string; address: string; hours: string } | null>(null);
  const isScanning = useRef(false);

  // Init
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
          setState("scanning");
        }
      } catch (err: any) {
        if (!cancelled) {
          setCameraError(
            err.name === "NotAllowedError"
              ? "Permissão de câmera negada."
              : "Erro ao acessar a câmera."
          );
        }
      }
    }

    init();

    return () => {
      cancelled = true;
      if (scanIntervalRef.current) clearInterval(scanIntervalRef.current);
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, [loadModels]);

  // Scan loop
  const doScan = useCallback(async () => {
    if (!videoRef.current || !isLoaded || isScanning.current) return;
    isScanning.current = true;

    try {
      const descriptor = await detectAndDescribe(videoRef.current);
      if (!descriptor) {
        isScanning.current = false;
        return;
      }

      setScanCount((c) => c + 1);

      const result = await recognizeMutation.mutateAsync({
        descriptor: Array.from(descriptor),
      });

      if (result.found && result.client) {
        setState("found");
        setFoundClient(result.client);
        // Stop scanning
        if (scanIntervalRef.current) {
          clearInterval(scanIntervalRef.current);
          scanIntervalRef.current = null;
        }
      }
    } catch {
      // ignore errors silently during scanning
    } finally {
      isScanning.current = false;
    }
  }, [isLoaded, detectAndDescribe, recognizeMutation]);

  useEffect(() => {
    if (state !== "scanning" || !isLoaded) return;

    scanIntervalRef.current = window.setInterval(doScan, 1000);

    return () => {
      if (scanIntervalRef.current) clearInterval(scanIntervalRef.current);
    };
  }, [state, isLoaded, doScan]);

  // After 20 scans without match → not found
  useEffect(() => {
    if (scanCount >= 20 && state === "scanning") {
      setState("not-found");
      if (scanIntervalRef.current) {
        clearInterval(scanIntervalRef.current);
        scanIntervalRef.current = null;
      }
    }
  }, [scanCount, state]);

  const retrySearch = () => {
    setScanCount(0);
    setFoundClient(null);
    setState("scanning");
  };

if (selectedMarket && foundClient) {
    return (
      <MarketTotem
        clientId={foundClient.id}
        clientName={foundClient.fullName}
        marketName={selectedMarket.name}
        marketAddress={selectedMarket.address}
      />
    );
  }

  if (cameraError) {
    return <div className="min-h-screen text-gray-500">Erro: {cameraError}</div>;
  }

  return (
    <div className="min-h-screen bg-white dark:bg-black text-gray-900 dark:text-white">
      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="fixed top-0 left-0 right-0 z-50 bg-white dark:bg-black border-b border-gray-200 dark:border-white/10"
      >
        <div className="container flex items-center justify-between h-16">
          <button onClick={() => navigate("/")} className="flex items-center gap-2 text-sm font-medium hover:text-black/60 transition-colors">
            <ArrowLeft size={18} />
            Voltar
          </button>
          <span className="text-lg font-black tracking-tight">ZENIX</span>
          {toggleTheme && (
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg bg-gray-100 dark:bg-white/10 hover:bg-gray-200 dark:hover:bg-white/20"
            >
              {theme === "dark" ? <Sun size={20} /> : <Moon size={20} />}
            </button>
          )}
        </div>
      </motion.header>

      <div className="pt-28 pb-16 px-4">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-2xl font-black mb-2">Reconhecimento Facial</h1>
          <p className="text-gray-500 text-sm">Posicione seu rosto na câmera para identificação</p>
        </motion.div>

        <div className="flex flex-col md:flex-row gap-6 max-w-5xl mx-auto items-stretch">
          <div className="relative w-full md:w-1/2 h-full min-h-[400px] mx-auto md:mx-0 rounded-3xl overflow-hidden bg-gray-100 dark:bg-white/5">
            {state === "initializing" && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 z-20 bg-white dark:bg-gray-950">
                <Loader2 size={32} className="animate-spin text-gray-400" />
                <p className="text-sm text-gray-500">
                  {isLoading ? "Carregando IA..." : "Iniciando câmera..."}
                </p>
              </div>
            )}

            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="absolute inset-0 w-full h-full object-cover"
              style={{ transform: "scaleX(-1)" }}
            />

            {state === "scanning" && (
              <div className="absolute inset-0 z-10 pointer-events-none flex items-center justify-center">
                <motion.div
                  className="w-48 h-48 rounded-full border-4 border-gray-300 dark:border-gray-600"
                  animate={{
                    scale: [1, 1.05, 1],
                    borderColor: ["rgba(0,0,0,0.3)", "rgba(0,0,0,0.6)", "rgba(0,0,0,0.3)"],
                  }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
              </div>
            )}

            <AnimatePresence>
              {state === "found" && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="absolute inset-0 z-20 flex items-center justify-center bg-green-500/20 backdrop-blur-sm"
                >
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", damping: 10 }}
                  >
                    <CheckCircle size={80} className="text-green-600" />
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>

            {state === "scanning" && (
              <motion.div
                className="absolute top-3 left-3 z-20 px-3 py-1.5 rounded-full text-xs font-semibold bg-white/80 dark:bg-gray-800 text-gray-600 dark:text-gray-300 backdrop-blur flex items-center gap-1.5"
                animate={{ opacity: [0.6, 1, 0.6] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                <Loader2 size={12} className="animate-spin" />
                Buscando...
              </motion.div>
            )}
          </div>

          {state === "found" && foundClient && (
            <div className="w-full md:w-1/2 space-y-4 overflow-y-auto pr-2" style={{ maxHeight: '400px' }}>
              <h3 className="font-bold text-lg mb-3 flex items-center gap-2">
                <Store size={20} />
                Mini Mercados Autônomos
              </h3>
              <p className="text-sm text-gray-500 mb-4">
                Mercados disponíveis em {foundClient.city}/{foundClient.state}
              </p>

              <div className="space-y-3">
                {getMarketsForCity(foundClient.city).map((market, i) => (
                  <motion.button
                    key={i}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.15 }}
                    onClick={() => setSelectedMarket(market)}
                    className="w-full p-4 border border-gray-200 dark:border-white/10 rounded-xl hover:border-gray-300 dark:hover:border-gray-600 transition-colors text-left bg-white dark:bg-white/5"
                  >
                    <div className="w-10 h-10 bg-gray-100 dark:bg-white/5 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Store size={20} className="text-gray-500" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm">{market.name}</p>
                      <p className="text-xs text-gray-500 flex items-center gap-1">
                        <MapPin size={10} />
                        {market.address}
                      </p>
                    </div>
                    <span className="text-xs font-medium bg-gray-100 dark:bg-white/5 px-2 py-1 rounded-full whitespace-nowrap">
                      {market.hours}
                    </span>
                  </motion.button>
                ))}
              </div>
            </div>
          )}
        </div>

        {state === "found" && foundClient && (
          <motion.div
            key="found"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-8 space-y-6 max-w-lg mx-auto"
          >
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center overflow-hidden">
                  {foundClient.faceSnapshotUrl || foundClient.profilePhotoUrl ? (
                    <img
                      src={foundClient.faceSnapshotUrl ?? foundClient.profilePhotoUrl ?? ""}
                      alt={foundClient.fullName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-2xl font-bold text-gray-600 dark:text-gray-300">
                      {foundClient.fullName.charAt(0)}
                    </span>
                  )}
                </div>
                <div>
                  <h2 className="text-xl font-bold">{foundClient.fullName}</h2>
                  <p className="text-sm text-gray-500 flex items-center gap-1">
                    <MapPin size={14} />
                    {foundClient.city}/{foundClient.state}
                  </p>
                </div>
</div>
            </div>
          </motion.div>
        )}

        {state === "not-found" && (
          <motion.div
            key="notfound"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="mt-8 text-center space-y-4"
          >
            <XCircle size={48} className="text-gray-300 mx-auto" />
            <h2 className="font-bold text-lg">Não identificado</h2>
            <p className="text-sm text-gray-500">
              Não encontramos seu rosto no sistema. Faça seu cadastro primeiro.
            </p>
            <div className="flex gap-3 justify-center pt-2">
              <Button variant="outline" onClick={retrySearch} className="flex items-center gap-2">
                <Camera size={16} /> Tentar novamente
              </Button>
              <Button onClick={() => navigate("/signup")} className="bg-gray-900 dark:bg-white text-white dark:text-gray-900 hover:bg-gray-800 dark:hover:bg-gray-200">
                Fazer cadastro
              </Button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
