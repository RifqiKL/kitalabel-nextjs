"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import type { DesignEditor, ExportFormat } from "@/lib/design-editor";

export function ExportDialog({ editor, onClose }: { editor: DesignEditor; onClose: () => void }) {
    const [format, setFormat] = useState<ExportFormat>("png");
    const [dpi, setDpi] = useState(300);
    const [bleed, setBleed] = useState(false);
    const [all, setAll] = useState(false);
    const [busy, setBusy] = useState(false);

    return (
        <Modal title="Export desain" description="Unduh desain untuk dicetak atau dibagikan." onClose={busy ? undefined : onClose}>
            <div className="space-y-4 px-6 pb-6">
                <div className="grid grid-cols-4 gap-2">
                    {(["png", "jpeg", "svg", "pdf"] as const).map((f) => (
                        <button type="button" key={f} className="ds-choice font-semibold" aria-pressed={format === f} onClick={() => setFormat(f)}>{f === "jpeg" ? "JPG" : f.toUpperCase()}</button>
                    ))}
                </div>
                {format !== "svg" && (
                    <label className="ds-field">Resolusi
                        <select aria-label="Resolusi" value={dpi} onChange={(e) => setDpi(Number(e.target.value))}>
                            <option value={150}>150 DPI</option>
                            <option value={300}>300 DPI · Print</option>
                            <option value={600}>600 DPI</option>
                        </select>
                    </label>
                )}
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={bleed} onChange={(e) => setBleed(e.target.checked)} /> Sertakan bleed 1,5 mm</label>
                {editor.doc.variants.length > 1 && <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={all} onChange={(e) => setAll(e.target.checked)} /> Export semua varian</label>}
                <p className="text-xs leading-5 text-neutral-500">
                    Garis panduan tidak ikut diekspor.
                    {(format === "jpeg" || format === "pdf") && " Area transparan akan menjadi putih."}
                </p>
                <button type="button" disabled={busy} className="ds-button ds-primary w-full" onClick={async () => {
                    setBusy(true);
                    await editor.exportDesign({ format, dpi, bleed, all });
                    setBusy(false);
                    if (editor.getSnapshot().message?.kind !== "error") onClose();
                }}><Download className="size-4" />{busy ? "Mengekspor…" : "Download"}</button>
            </div>
        </Modal>
    );
}
