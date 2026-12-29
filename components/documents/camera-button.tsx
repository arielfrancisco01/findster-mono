"use client";

import { useEffect, useRef, useState } from "react";
import { Camera } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

interface Props {
  onPhoto: (file: File) => void;
  label?: string;
  size?: "default" | "sm";
  className?: string;
}

/**
 * Telemóvel e tablet: abre a aplicação de câmara do aparelho (não exige HTTPS).
 * Computador com webcam: mostra a imagem ao vivo (exige HTTPS ou localhost).
 */
export function CameraButton({ onPhoto, label = "Tirar fotografia", size = "default", className }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState("");

  const start = () => {
    const touch = window.matchMedia("(pointer: coarse)").matches;
    if (touch || !navigator.mediaDevices?.getUserMedia) return input.current?.click();
    setFailed("");
    setReady(false);
    setOpen(true);
  };

  useEffect(() => {
    if (!open) return;
    let stream: MediaStream | undefined;
    let closed = false;
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: { ideal: "environment" }, width: { ideal: 1920 } }, audio: false })
      .then((media) => {
        // O diálogo pode ter sido fechado enquanto se pedia permissão.
        if (closed) return media.getTracks().forEach((t) => t.stop());
        stream = media;
        if (video.current) video.current.srcObject = media;
      })
      .catch(() => setFailed("Não foi possível abrir a câmara. Verifique a permissão ou escolha um ficheiro."));
    return () => {
      closed = true;
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [open]);

  const capture = () => {
    const source = video.current;
    if (!source?.videoWidth) return;
    const canvas = document.createElement("canvas");
    canvas.width = source.videoWidth;
    canvas.height = source.videoHeight;
    canvas.getContext("2d")!.drawImage(source, 0, 0);
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        onPhoto(new File([blob], "camara.jpg", { type: "image/jpeg" }));
        setOpen(false);
      },
      "image/jpeg",
      0.92,
    );
  };

  return (
    <>
      <Button type="button" variant="outline" size={size} className={className} onClick={start}>
        <Camera size="16" /> {label}
      </Button>
      <input
        ref={input}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        aria-hidden="true"
        tabIndex={-1}
        data-testid="camera-input"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onPhoto(file);
          e.target.value = "";
        }}
      />
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Tirar fotografia</DialogTitle>
            <DialogDescription>Enquadre apenas um documento, com boa luz.</DialogDescription>
          </DialogHeader>
          {failed ? (
            <p role="alert" className="text-sm text-destructive">{failed}</p>
          ) : (
            <video ref={video} autoPlay playsInline muted onLoadedMetadata={() => setReady(true)} className="w-full rounded-lg bg-black" />
          )}
          <Button type="button" onClick={capture} disabled={!ready || Boolean(failed)}>
            <Camera size="16" /> Capturar
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}
