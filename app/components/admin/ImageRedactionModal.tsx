"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import {
    ShieldCheck as FaShieldAlt,
    Undo2 as FaUndo,
    Trash2 as FaTrash,
    X as FaTimes,
    Send as FaPaperPlane,
    Info as FaInfoCircle,
} from "lucide-react";

interface RedactionBox {
    /** Normalized coordinates (0..1) relative to image dimensions */
    x: number;
    y: number;
    width: number;
    height: number;
}

interface ImageRedactionModalProps {
    file: File;
    onCancel: () => void;
    onConfirm: (redactedFile: File, redactedRegionsCount: number) => void;
}

export default function ImageRedactionModal({
    file,
    onCancel,
    onConfirm,
}: ImageRedactionModalProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const imageRef = useRef<HTMLImageElement | null>(null);

    const [isLoaded, setIsLoaded] = useState(false);
    const [loadError, setLoadError] = useState<string | null>(null);
    const [boxes, setBoxes] = useState<RedactionBox[]>([]);
    const [draftBox, setDraftBox] = useState<RedactionBox | null>(null);
    const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(null);
    const [isExporting, setIsExporting] = useState(false);

    // Load file into HTMLImageElement
    useEffect(() => {
        const objectUrl = URL.createObjectURL(file);
        const img = new Image();

        img.onload = () => {
            imageRef.current = img;
            setIsLoaded(true);
            setLoadError(null);
        };

        img.onerror = () => {
            setLoadError("Görsel yüklenemedi. Lütfen geçerli bir PNG/JPG/WEBP dosyası seçin.");
        };

        img.src = objectUrl;

        return () => {
            URL.revokeObjectURL(objectUrl);
        };
    }, [file]);

    // Render image + redaction boxes on display canvas
    const redrawCanvas = useCallback(() => {
        const canvas = canvasRef.current;
        const img = imageRef.current;
        if (!canvas || !img) return;

        const maxDisplayWidth = 960;
        const scale = img.naturalWidth > maxDisplayWidth ? maxDisplayWidth / img.naturalWidth : 1;
        const width = Math.max(1, Math.round(img.naturalWidth * scale));
        const height = Math.max(1, Math.round(img.naturalHeight * scale));

        if (canvas.width !== width || canvas.height !== height) {
            canvas.width = width;
            canvas.height = height;
        }

        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        ctx.clearRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        // Draw confirmed solid black redaction boxes
        ctx.fillStyle = "#000000";
        for (const box of boxes) {
            ctx.fillRect(
                box.x * width,
                box.y * height,
                box.width * width,
                box.height * height
            );
        }

        // Draw active drag preview
        if (draftBox) {
            ctx.fillStyle = "rgba(0, 0, 0, 0.78)";
            ctx.fillRect(
                draftBox.x * width,
                draftBox.y * height,
                draftBox.width * width,
                draftBox.height * height
            );
            ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue("--md-primary");
            ctx.lineWidth = 2;
            ctx.setLineDash([5, 4]);
            ctx.strokeRect(
                draftBox.x * width,
                draftBox.y * height,
                draftBox.width * width,
                draftBox.height * height
            );
            ctx.setLineDash([]);
        }
    }, [boxes, draftBox]);

    useEffect(() => {
        if (isLoaded) {
            redrawCanvas();
        }
    }, [isLoaded, redrawCanvas]);

    const getNormalizedCoords = (clientX: number, clientY: number) => {
        const canvas = canvasRef.current;
        if (!canvas) return { x: 0, y: 0 };
        const rect = canvas.getBoundingClientRect();
        const x = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
        const y = Math.min(1, Math.max(0, (clientY - rect.top) / rect.height));
        return { x, y };
    };

    const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        const coords = getNormalizedCoords(e.clientX, e.clientY);
        setDragStart(coords);
        setDraftBox({ x: coords.x, y: coords.y, width: 0, height: 0 });
    };

    const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
        if (!dragStart) return;
        e.preventDefault();
        const current = getNormalizedCoords(e.clientX, e.clientY);
        setDraftBox({
            x: Math.min(dragStart.x, current.x),
            y: Math.min(dragStart.y, current.y),
            width: Math.abs(current.x - dragStart.x),
            height: Math.abs(current.y - dragStart.y),
        });
    };

    const finishDrag = () => {
        if (draftBox && draftBox.width > 0.008 && draftBox.height > 0.008) {
            setBoxes((prev) => [...prev, draftBox]);
        }
        setDragStart(null);
        setDraftBox(null);
    };

    const handleExportAndConfirm = async () => {
        const img = imageRef.current;
        if (!img) return;

        setIsExporting(true);
        try {
            // Export at full original resolution so OCR stays sharp,
            // while permanently burning black boxes and stripping EXIF metadata.
            const exportCanvas = document.createElement("canvas");
            exportCanvas.width = img.naturalWidth;
            exportCanvas.height = img.naturalHeight;

            const ctx = exportCanvas.getContext("2d");
            if (!ctx) {
                throw new Error("Canvas context oluşturulamadı.");
            }

            ctx.drawImage(img, 0, 0);
            ctx.fillStyle = "#000000";
            for (const box of boxes) {
                ctx.fillRect(
                    Math.round(box.x * img.naturalWidth),
                    Math.round(box.y * img.naturalHeight),
                    Math.round(box.width * img.naturalWidth),
                    Math.round(box.height * img.naturalHeight)
                );
            }

            const outputType =
                file.type === "image/jpeg" ? "image/jpeg" : "image/png";
            const outputExt = outputType === "image/jpeg" ? "jpg" : "png";

            const blob = await new Promise<Blob>((resolve, reject) => {
                exportCanvas.toBlob(
                    (b) => {
                        if (b) resolve(b);
                        else reject(new Error("Görsel dışa aktarılamadı."));
                    },
                    outputType,
                    outputType === "image/jpeg" ? 0.92 : undefined
                );
            });

            // Dosya adını da anonimleştir
            const sanitizedFile = new File(
                [blob],
                `redacted-statement.${outputExt}`,
                { type: outputType }
            );

            onConfirm(sanitizedFile, boxes.length);
        } catch (err) {
            setLoadError(
                err instanceof Error ? err.message : "Görsel işlenirken hata oluştu."
            );
            setIsExporting(false);
        }
    };

    return (
        <div
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-4"
            onClick={() => !isExporting && onCancel()}
        >
            <div
                className="bg-md-surface-container w-full max-w-4xl rounded-3xl border border-md-outline-variant/40 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="p-4 sm:p-5 border-b border-md-outline-variant/30 flex items-center justify-between bg-md-success/10">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-md-success text-md-on-success flex items-center justify-center shrink-0 shadow-md">
                            <FaShieldAlt size="1em" />
                        </div>
                        <div>
                            <h3 className="font-bold text-base sm:text-lg text-md-on-surface">
                                Görsel Kişisel Bilgi Sansürleme
                            </h3>
                            <p className="text-xs text-md-on-surface-variant">
                                AI&apos;ya göndermeden önce Ad-Soyad, IBAN, Kart No ve adres alanlarını sürükleyerek karartın
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={isExporting}
                        className="p-2 rounded-xl text-md-on-surface-variant hover:text-md-on-surface-variant hover:text-md-on-surface hover:bg-md-surface-container-high transition"
                    >
                        <FaTimes size="1em" />
                    </button>
                </div>

                {/* Toolbar & Tip */}
                <div className="px-4 sm:px-5 py-3 border-b border-md-outline-variant/30 bg-md-surface-container-low bg-md-surface-container-low flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs text-md-on-surface-variant">
                        <FaInfoCircle size="1em" className="text-md-primary shrink-0" />
                        <span>
                            Karartılan bölgeler kalıcı olarak siyaha boyanır ve EXIF/konum bilgileri otomatik silinir.
                        </span>
                    </div>

                    <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-md-primary-container text-md-on-primary-container">
                            {boxes.length} alan karartıldı
                        </span>
                        <button
                            type="button"
                            onClick={() => setBoxes((prev) => prev.slice(0, -1))}
                            disabled={boxes.length === 0 || isExporting}
                            className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-md-outline-variant/50 text-md-on-surface hover:bg-md-surface-container-high disabled:opacity-40 transition flex items-center gap-1.5"
                        >
                            <FaUndo size="1em" />
                            Geri Al
                        </button>
                        <button
                            type="button"
                            onClick={() => setBoxes([])}
                            disabled={boxes.length === 0 || isExporting}
                            className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-md-outline-variant/50 text-md-error hover:bg-md-error/10 disabled:opacity-40 transition flex items-center gap-1.5"
                        >
                            <FaTrash size="1em" />
                            Temizle
                        </button>
                    </div>
                </div>

                {/* Canvas Container */}
                <div className="flex-1 overflow-auto p-4 bg-md-surface-container-high bg-md-surface-container-lowest flex items-center justify-center min-h-[280px]">
                    {loadError ? (
                        <p className="text-sm text-md-error font-medium">{loadError}</p>
                    ) : !isLoaded ? (
                        <p className="text-sm text-md-on-surface-variant">Görsel hazırlanıyor...</p>
                    ) : (
                        <canvas
                            ref={canvasRef}
                            onPointerDown={handlePointerDown}
                            onPointerMove={handlePointerMove}
                            onPointerUp={finishDrag}
                            onPointerCancel={finishDrag}
                            className="max-w-full max-h-[60vh] h-auto w-auto rounded-xl shadow-lg border border-md-outline-variant cursor-crosshair touch-none select-none"
                        />
                    )}
                </div>

                {/* Footer */}
                <div className="p-4 sm:p-5 border-t border-md-outline-variant/30 bg-md-surface-container-low bg-md-surface-container flex flex-wrap items-center justify-between gap-3">
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={isExporting}
                        className="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-md-on-surface-variant hover:bg-md-surface-container-high dark:hover:bg-md-surface-container-high transition"
                    >
                        İptal
                    </button>

                    <button
                        type="button"
                        onClick={handleExportAndConfirm}
                        disabled={!isLoaded || !!loadError || isExporting}
                        className="px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold bg-md-success hover:bg-md-success/90 text-md-on-success disabled:opacity-50 transition flex items-center gap-2"
                    >
                        <FaPaperPlane size="1em" />
                        {isExporting
                            ? "Hazırlanıyor..."
                            : boxes.length > 0
                              ? `Sansürleyip AI'ya Gönder (${boxes.length} alan)`
                              : "EXIF Temizleyip AI'ya Gönder"}
                    </button>
                </div>
            </div>
        </div>
    );
}
