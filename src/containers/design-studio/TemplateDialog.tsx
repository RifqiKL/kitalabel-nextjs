"use client";

import { useMemo, useState } from "react";
import { LoaderCircle } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { finishes, materials, packings, rp } from "@/containers/produk/data";
import { useLabelPrices } from "@/hooks/useLabelPrices";
import type { DesignEditor } from "@/lib/design-editor";
import { maxLabelSize, type LabelSpec } from "@/models/design-studio";
import { hasSameGeometry, templateSpec, type TemplateSizeMode, type TemplateSummary } from "@/models/design-template";
import { ChoiceButton, Legend, StudioButton } from "./StudioControls";

const MODES: { id: TemplateSizeMode; title: string; hint: string }[] = [
    { id: "resize", title: "Gunakan ukuran template", hint: "Kanvas mengikuti ukuran template." },
    { id: "fit", title: "Pertahankan ukuran kanvas", hint: "Template disesuaikan ke kanvas ini. Lapisan tetap bisa diedit." },
];

const sizeLabel = (spec: LabelSpec) => `${spec.shape} · ${spec.w} × ${spec.h} mm`;

export function TemplateDialog({ template, spec, editor, onClose }: {
    template: TemplateSummary;
    spec: LabelSpec;
    editor: DesignEditor;
    onClose: () => void;
}) {
    // Keep the spec from when the dialog opened so its content stays stable while applying.
    const [current] = useState(spec);
    const [choice, setChoice] = useState<TemplateSizeMode>("resize");
    const [applying, setApplying] = useState(false);
    const [error, setError] = useState("");

    const proposed = useMemo(() => templateSpec(current, template), [current, template]);
    const same = hasSameGeometry(current, proposed);
    const mode: TemplateSizeMode = same ? "fit" : choice;
    const target = mode === "resize" ? proposed : current;
    const { quote, loading } = useLabelPrices(target);

    const material = materials[current.material].name;
    const limit = maxLabelSize(current.material);
    const specLine = [
        material,
        finishes.find((f) => f.id === current.lam)?.name,
        `${current.quantity.toLocaleString("id-ID")} pcs`,
        packings.find((p) => p.id === current.out)?.name,
    ].filter(Boolean).join(" · ");

    const notes: string[] = [];
    if (mode === "fit" && !same) {
        notes.push("Desain diletakkan di tengah. Jika template lebih besar dari kanvas, ukurannya diperkecil supaya semua bagian tetap terlihat.");
    }
    if (mode === "resize") {
        if (Math.max(template.w, template.h) > limit) notes.push(`Template diperkecil agar sesuai batas ${limit} mm untuk ${material}.`);
        if (current.variants > 1) notes.push("Varian lain ikut menyesuaikan ukuran baru.");
    }

    const close = applying ? undefined : onClose;
    const apply = async () => {
        setApplying(true);
        setError("");
        if (await editor.applyTemplate(template, mode)) {
            onClose();
            return;
        }
        setError(editor.getSnapshot().message?.text ?? "Template tidak diterapkan.");
        editor.dismissMessage();
        setApplying(false);
    };

    return (
        <Modal
            title={same ? "Gunakan template ini?" : "Gunakan ukuran template?"}
            description={`${template.name} akan mengganti desain pada varian ini. Bahan, finishing, dan jumlah cetak tetap mengikuti pilihan Anda.`}
            onClose={close}
        >
            <div className="space-y-4 overflow-y-auto px-6 pb-5 text-sm">
                {!same && (
                    <fieldset disabled={applying}>
                        <Legend>Ukuran yang dipakai</Legend>
                        <div className="space-y-2">
                            {MODES.map((m) => (
                                <ChoiceButton key={m.id} layout="row" className="py-2.5" aria-pressed={mode === m.id} onClick={() => setChoice(m.id)}>
                                    <span>
                                        <span className="block font-semibold">{m.title}</span>
                                        <span className="block text-xs text-neutral-500">{m.hint}</span>
                                    </span>
                                </ChoiceButton>
                            ))}
                        </div>
                    </fieldset>
                )}
                <dl className="divide-y rounded-lg border">
                    <Fact label="Ukuran saat ini">{sizeLabel(current)}</Fact>
                    {!same && <Fact label="Ukuran template">{sizeLabel(proposed)}</Fact>}
                    <Fact label={mode === "resize" ? "Total baru" : "Total saat ini"}>
                        {loading ? <LoaderCircle className="ml-auto size-4 animate-spin" aria-label="Memuat harga" /> : quote ? (quote.masked ? "Hubungi sales" : rp(quote.total)) : "Tidak tersedia"}
                    </Fact>
                    <Fact label="Spesifikasi">{specLine}</Fact>
                </dl>
                {notes.map((note) => <p key={note} className="text-xs/relaxed text-neutral-500">{note}</p>)}
                {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-xs text-red-700">{error}</p>}
            </div>
            <footer className="flex shrink-0 justify-end gap-2 border-t px-6 py-4">
                <StudioButton disabled={applying} onClick={onClose}>Batal</StudioButton>
                <StudioButton variant="primary" disabled={applying} onClick={() => { void apply(); }}>
                    {applying && <LoaderCircle className="size-4 animate-spin" />}
                    {applying ? "Menerapkan template…" : same ? "Gunakan template" : mode === "fit" ? "Sesuaikan ke kanvas" : "Gunakan ukuran template"}
                </StudioButton>
            </footer>
        </Modal>
    );
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <div className="flex items-center justify-between gap-4 px-3 py-2">
            <dt className="shrink-0 text-neutral-500">{label}</dt>
            <dd className="text-right font-medium">{children}</dd>
        </div>
    );
}
