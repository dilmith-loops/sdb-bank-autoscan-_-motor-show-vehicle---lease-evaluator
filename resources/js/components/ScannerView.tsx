import React, { useRef, useState, useEffect } from 'react';
import { Camera, SwitchCamera, Upload, Sparkles, AlertCircle, RefreshCw, Car, ChevronRight } from 'lucide-react';


/** Longest edge sent to the AI; plenty for vehicle recognition and keeps requests small. */
const MAX_IMAGE_DIMENSION = 1600;
const JPEG_QUALITY = 0.85;

interface ScannerViewProps {
  onScanImage: (base64Data: string, mimeType: string) => void;
  isAnalyzing: boolean;
  isGuest: boolean;
  onOpenProfile: () => void;
}

export const ScannerView: React.FC<ScannerViewProps> = ({
  onScanImage,
  isAnalyzing,
  isGuest,
  onOpenProfile,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [stream, setStream] = useState<MediaStream | null>(null);

  // Start camera stream
  const startCamera = async (mode: 'environment' | 'user' = facingMode) => {
    setCameraError(null);
    try {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }

      const newStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: mode,
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });

      setStream(newStream);
      if (videoRef.current) {
        videoRef.current.srcObject = newStream;
        await videoRef.current.play();
      }
      setCameraActive(true);
    } catch (err: any) {
      console.warn('Camera access issue:', err);
      setCameraError(
        err.name === 'NotAllowedError'
          ? 'Camera permission denied. You can still upload vehicle photos to evaluate.'
          : 'Camera unavailable in this browser context. Please use photo upload.'
      );
      setCameraActive(false);
    }
  };

  // Stop camera stream on unmount
  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [stream]);

  // Flip camera between back/front
  const toggleCamera = () => {
    const newMode = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(newMode);
    startCamera(newMode);
  };

  // Capture frame from active camera (downscaled so uploads stay small)
  const captureSnapshot = () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const w = video.videoWidth || 640;
    const h = video.videoHeight || 480;
    const scale = Math.min(1, MAX_IMAGE_DIMENSION / Math.max(w, h));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const base64Data = canvas.toDataURL('image/jpeg', JPEG_QUALITY);
    onScanImage(base64Data, 'image/jpeg');
  };

  // Handle uploaded photo: decode, downscale and re-encode as JPEG so large
  // phone photos stay well under the server's request size limit.
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, MAX_IMAGE_DIMENSION / Math.max(img.naturalWidth, img.naturalHeight));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.naturalWidth * scale);
      canvas.height = Math.round(img.naturalHeight * scale);
      const ctx = canvas.getContext('2d');
      URL.revokeObjectURL(objectUrl);
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      onScanImage(canvas.toDataURL('image/jpeg', JPEG_QUALITY), 'image/jpeg');
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      // Fall back to sending the original file (e.g. formats the browser cannot draw)
      const reader = new FileReader();
      reader.onload = () => onScanImage(reader.result as string, file.type || 'image/jpeg');
      reader.readAsDataURL(file);
    };
    img.src = objectUrl;
    // Reset input
    e.target.value = '';
  };


  return (
    <div className="flex flex-col gap-5">
      {/* Main Viewfinder Card */}
      <div
        className={`relative rounded-3xl overflow-hidden ${cameraActive ? 'bg-neutral-950' : 'bg-white'} border border-[#ebe5de] glow-brand ${
          cameraActive
            ? 'aspect-[4/3] sm:aspect-[16/10] max-h-[460px]'
            : 'min-h-[340px] sm:min-h-[380px]'
        } flex items-center justify-center`}
      >
        {/* Active video stream */}
        <video
          ref={videoRef}
          playsInline
          muted
          className={`w-full h-full object-cover ${cameraActive ? 'block' : 'hidden'}`}
        />

        {/* Camera inactive / placeholder screen */}
        {!cameraActive && (
          <div className="relative w-full h-full bg-gradient-to-b from-white via-[#fffaf5] to-[#fff3e8] flex flex-col items-center justify-center py-8 px-5 sm:p-8 text-center overflow-hidden">
            {/* Viewfinder framing: soft grid + corner brackets */}
            <div className="absolute inset-0 viewfinder-grid pointer-events-none" />
            <div className="absolute inset-4 pointer-events-none">
              {['top-0 left-0 border-t-2 border-l-2 rounded-tl-2xl', 'top-0 right-0 border-t-2 border-r-2 rounded-tr-2xl', 'bottom-0 left-0 border-b-2 border-l-2 rounded-bl-2xl', 'bottom-0 right-0 border-b-2 border-r-2 rounded-br-2xl'].map((c) => (
                <span key={c} className={`absolute w-7 h-7 border-[#f37c1e]/60 ${c}`} />
              ))}
            </div>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-56 h-56 rounded-full bg-[#f37c1e]/10 blur-[60px] pointer-events-none" />

            <div className="relative mb-4">
              <div className="w-16 h-16 rounded-2xl bg-white border border-[#fbd9bb] shadow-[0_10px_30px_-12px_rgba(243,124,30,0.5)] flex items-center justify-center animate-pulse-glow">
                <Car className="w-8 h-8 text-[#f37c1e]" />
              </div>
              <div className="absolute -bottom-1.5 -right-1.5 p-1 rounded-full bg-[#f37c1e] text-white ring-2 ring-white">
                <Sparkles className="w-3 h-3" />
              </div>
            </div>

            <span className="relative text-[10px] font-bold uppercase tracking-[0.16em] text-[#e2660b] mb-1">
              AI Vehicle Scanner
            </span>
            <h3 className="relative text-lg sm:text-xl font-bold font-heading mb-1.5 text-neutral-900">
              Scan any car on the show floor
            </h3>
            <p className="relative text-[13px] text-neutral-500 max-w-xs sm:max-w-sm mb-5 leading-relaxed">
              Get specs, condition, Sri Lankan market value and your estimated Sampath lease in seconds.
            </p>

            <div className="relative flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5 w-full max-w-xs sm:max-w-none">
              <button
                type="button"
                onClick={() => startCamera('environment')}
                className="btn-primary flex items-center justify-center gap-2 text-sm font-bold py-3 px-5 rounded-2xl transition-transform active:scale-95"
              >
                <Camera className="w-4.5 h-4.5" />
                <span>Open Camera</span>
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="btn-secondary flex items-center justify-center gap-2 text-sm font-semibold py-3 px-5 rounded-2xl transition-colors"
              >
                <Upload className="w-4.5 h-4.5" />
                <span>Upload a Photo</span>
              </button>
            </div>

            {cameraError && (
              <div className="relative mt-3.5 p-2.5 glass-tint-rose rounded-xl text-xs text-rose-700 max-w-sm flex items-center gap-2 text-left">
                <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
                <span>{cameraError}</span>
              </div>
            )}
          </div>
        )}

        {/* Viewfinder Target Overlays when camera is active */}
        {cameraActive && (
          <>
            {/* Vignette to draw focus toward the AR bounding box */}
            <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_60%_55%_at_50%_48%,transparent_40%,rgba(2,6,23,0.55)_100%)]" />

            {/* AR bounding box with glowing corner brackets */}
            <div className="absolute inset-8 sm:inset-12 pointer-events-none">
              <div className="relative w-full h-full rounded-2xl border border-[#ffa552]/25">
                {/* Corner brackets */}
                <div className="absolute -top-0.5 -left-0.5 w-8 h-8 border-t-[3px] border-l-[3px] border-[#ffa552] rounded-tl-xl animate-pulse-glow" />
                <div className="absolute -top-0.5 -right-0.5 w-8 h-8 border-t-[3px] border-r-[3px] border-[#ffa552] rounded-tr-xl animate-pulse-glow" />
                <div className="absolute -bottom-0.5 -left-0.5 w-8 h-8 border-b-[3px] border-l-[3px] border-[#ffa552] rounded-bl-xl animate-pulse-glow" />
                <div className="absolute -bottom-0.5 -right-0.5 w-8 h-8 border-b-[3px] border-r-[3px] border-[#ffa552] rounded-br-xl animate-pulse-glow" />

                {/* Scanning sweep line */}
                <div className="absolute inset-x-0 top-0 bottom-0 overflow-hidden rounded-2xl">
                  <div className="w-full h-0.5 bg-gradient-to-r from-transparent via-[#ffa552] to-transparent shadow-[0_0_14px_3px_rgba(255,165,82,0.75)] animate-scan-sweep" />
                </div>
              </div>
            </div>

            {/* Guidance pill + scanning progress bar */}
            <div className="absolute top-4 inset-x-0 flex flex-col items-center gap-2 pointer-events-none px-6">
              <div className="cam-control text-[11px] font-medium px-3 py-1 rounded-full flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                <span>Frame vehicle (front, 3/4 side, or badge)</span>
              </div>
              <div className="w-32 h-1 rounded-full bg-white/25 overflow-hidden">
                <div className="h-full w-1/3 rounded-full bg-gradient-to-r from-[#f37c1e] via-[#ffa552] to-[#f37c1e] animate-progress-sweep" />
              </div>
            </div>

            {/* In-viewfinder camera controls */}
            <div className="absolute top-4 right-4 flex items-center gap-2">
              <button
                type="button"
                onClick={toggleCamera}
                className="p-2 rounded-full cam-control transition-transform active:scale-90"
                title="Switch Camera"
              >
                <SwitchCamera className="w-4 h-4" />
              </button>
            </div>

            {/* Bottom snap action bar */}
            <div className="absolute bottom-4 inset-x-0 flex items-center justify-center gap-6 px-4">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="p-3 rounded-full cam-control transition-colors"
                title="Upload Photo"
              >
                <Upload className="w-5 h-5" />
              </button>

              {/* Shutter button */}
              <button
                type="button"
                onClick={captureSnapshot}
                disabled={isAnalyzing}
                className="relative p-1 rounded-full bg-white/30 border-2 border-white backdrop-blur-sm transition-transform active:scale-90 glow-brand-sm"
              >
                <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#f37c1e] to-[#e86f12] flex items-center justify-center text-white shadow-xl">
                  <Camera className="w-7 h-7" />
                </div>
              </button>

              <button
                type="button"
                onClick={() => startCamera(facingMode)}
                className="p-3 rounded-full cam-control transition-colors"
                title="Restart Camera"
              >
                <RefreshCw className="w-5 h-5" />
              </button>
            </div>
          </>
        )}

        {/* Loading / Analyzing Overlay */}
        {isAnalyzing && (
          <div className="absolute inset-0 bg-white/90 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center text-neutral-900 z-20">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full bg-[#f37c1e]/15 blur-[80px] pointer-events-none" />

            <div className="relative mb-4">
              <div className="w-16 h-16 rounded-2xl bg-white border border-[#fbd9bb] shadow-[0_10px_30px_-12px_rgba(243,124,30,0.5)] flex items-center justify-center">
                <RefreshCw className="w-8 h-8 text-[#f37c1e] animate-spin" />
              </div>
              <Sparkles className="w-5 h-5 text-[#f37c1e] absolute -top-1 -right-1 animate-bounce" />
            </div>

            <h4 className="relative text-base font-bold font-heading mb-1 text-neutral-900">
              AI Analyzing Vehicle...
            </h4>
            <div className="relative text-xs text-neutral-600 space-y-1 mb-4">
              <p className="animate-pulse">Inspecting body condition, paint luster & alloy wear...</p>
              <p className="text-[11px] text-neutral-500">Benchmarking Colombo market prices & Sampath lease rates</p>
            </div>

            <div className="relative w-40 h-1 rounded-full bg-[#fde2c9] overflow-hidden">
              <div className="h-full w-1/3 rounded-full bg-gradient-to-r from-[#f37c1e] via-[#ffa552] to-[#f37c1e] animate-progress-sweep" />
            </div>
          </div>
        )}
      </div>

      {/* Hidden file input */}
      <input
        type="file"
        ref={fileInputRef}
        accept="image/*"
        capture="environment"
        onChange={handleFileUpload}
        className="hidden"
      />

    </div>
  );
};
