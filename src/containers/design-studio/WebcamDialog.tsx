"use client";

import { useEffect, useRef, useState } from "react";
import { Camera } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { StudioButton } from "./StudioControls";

export function WebcamDialog({ onClose, onCapture }: { onClose: () => void; onCapture: (src: string) => void }) {
    const video = useRef<HTMLVideoElement>(null);
    const [ready, setReady] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        let cancelled = false;
        let stream: MediaStream | undefined;
        async function start() {
            try {
                if (!navigator.mediaDevices?.getUserMedia) throw new Error("Webcam tidak tersedia di browser ini.");
                stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
                if (cancelled) {
                    stream.getTracks().forEach((track) => track.stop());
                    return;
                }
                if (video.current) {
                    video.current.srcObject = stream;
                    await video.current.play();
                    setReady(true);
                }
            } catch {
                if (!cancelled) setError("Webcam tidak dapat dibuka. Periksa izin kamera pada browser.");
            }
        }
        void start();
        return () => {
            cancelled = true;
            stream?.getTracks().forEach((track) => track.stop());
        };
    }, []);

    return (
        <Modal title="Ambil foto" onClose={onClose}>
            <div className="space-y-4 px-6 pb-6">
                <video ref={video} muted playsInline className="aspect-video w-full rounded-lg bg-neutral-900 object-contain" />
                {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
                <StudioButton variant="primary" className="w-full" disabled={!ready} onClick={() => {
                    const v = video.current;
                    if (!v) return;
                    const canvas = document.createElement("canvas");
                    canvas.width = v.videoWidth;
                    canvas.height = v.videoHeight;
                    canvas.getContext("2d")?.drawImage(v, 0, 0);
                    onCapture(canvas.toDataURL("image/png"));
                    onClose();
                }}><Camera className="size-4" /> Capture</StudioButton>
            </div>
        </Modal>
    );
}
