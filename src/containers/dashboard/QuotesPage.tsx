"use client";

import { useEffect, useState } from "react";
import { LoaderCircle, X } from "lucide-react";
import { toast } from "@/components/ui/toast";
import { rp } from "@/containers/produk/data";
import { decideQuote, fetchQuote, fetchQuotes } from "@/lib/wp-api";
import { statusTone, type QuoteDetail, type QuotesPayload } from "@/models/dashboard";

export function QuotesPage() {
    const [data, setData] = useState<QuotesPayload | null>(null);
    const [tab, setTab] = useState<"fresh" | "reorder">("fresh");
    const [error, setError] = useState("");
    const [detail, setDetail] = useState<QuoteDetail | null>(null);
    const [busy, setBusy] = useState(false);

    const load = () => fetchQuotes().then(setData).catch((err: unknown) => setError(err instanceof Error ? err.message : "Penawaran gagal dimuat."));
    useEffect(() => { void load(); }, []);

    const open = async (id: number) => {
        try {
            setDetail(await fetchQuote(id));
        } catch (err) {
            toast(err instanceof Error ? err.message : "Detail penawaran gagal dimuat.", "error");
        }
    };

    const decide = async (decision: "accept" | "reject") => {
        if (!detail) return;
        setBusy(true);
        try {
            const result = await decideQuote(detail.quote.id, decision);
            toast(result.message);
            setDetail(null);
            await load();
        } catch (err) {
            toast(err instanceof Error ? err.message : "Keputusan gagal disimpan.", "error");
        } finally {
            setBusy(false);
        }
    };

    if (!data && !error) {
        return <div className="flex min-h-[40vh] items-center justify-center gap-2 text-sm text-[#62666D]"><LoaderCircle className="size-5 animate-spin" /> Memuat penawaran…</div>;
    }
    if (!data) return <p className="text-sm text-[#B42318]">{error}</p>;

    const items = tab === "fresh" ? data.fresh : data.reorder;

    return (
        <div>
            <h1 className="text-[32px] font-bold tracking-[-0.6px]">Penawaran</h1>
            <p className="mt-1 text-sm text-[#62666D]">Kelola penawaran baru dan harga khusus untuk pesanan ulang Anda.</p>
            <div className="mt-5 flex flex-wrap gap-2">
                <button type="button" onClick={() => setTab("fresh")} className={`h-9 rounded-full px-3.5 text-sm font-semibold ${tab === "fresh" ? "bg-[#FF8A00] text-black" : "bg-white ring-1 ring-[#E5E7EB]"}`}>Penawaran Baru {data.counts.fresh}</button>
                <button type="button" onClick={() => setTab("reorder")} className={`h-9 rounded-full px-3.5 text-sm font-semibold ${tab === "reorder" ? "bg-[#FF8A00] text-black" : "bg-white ring-1 ring-[#E5E7EB]"}`}>Reorder Offers {data.counts.reorder}</button>
            </div>
            <div className="mt-5 grid gap-3">
                {items.length === 0 && <p className="rounded-[22px] border border-[#EDEDED] bg-white p-8 text-center text-sm text-[#62666D]">{tab === "fresh" ? "Belum ada penawaran baru." : "Belum ada penawaran ulang."}</p>}
                {items.map((quote) => (
                    <article key={quote.id} className="flex flex-wrap items-center gap-4 rounded-[22px] border border-[#EDEDED] bg-white p-4">
                        <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                                <p className="font-semibold">{quote.number}</p>
                                <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusTone("quote")}`}>{quote.statusLabel}</span>
                            </div>
                            <p className="mt-1 text-sm">{quote.product}</p>
                            {quote.spec && <p className="text-xs text-[#62666D]">{quote.spec}</p>}
                            <p className="mt-1 text-xs text-[#62666D]">{quote.quantity.toLocaleString("id-ID")} pcs · {quote.date}</p>
                        </div>
                        <p className="text-sm font-semibold">{quote.totalPending ? "Total menyusul" : rp(quote.total)}</p>
                        <button type="button" onClick={() => void open(quote.id)} className="h-9 rounded-full px-3 text-xs font-semibold text-[#BA4C00]">Lihat</button>
                    </article>
                ))}
            </div>
            {detail && (
                <div className="fixed inset-0 z-[60] flex justify-end bg-black/35" onClick={() => setDetail(null)}>
                    <aside className="flex h-full w-full max-w-[420px] flex-col overflow-y-auto bg-white p-5 shadow-2xl" onClick={(event) => event.stopPropagation()}>
                        <div className="flex items-start justify-between gap-3">
                            <div>
                                <h2 className="text-lg font-semibold">{detail.quote.number}</h2>
                                <p className="mt-1 text-sm text-[#62666D]">{detail.quote.statusLabel} · {detail.quote.date}</p>
                            </div>
                            <button type="button" aria-label="Tutup penawaran" onClick={() => setDetail(null)} className="rounded-full p-1 hover:bg-[#F3F4F6]"><X className="size-5" /></button>
                        </div>
                        <p className="mt-4 font-semibold">{detail.quote.product}</p>
                        <p className="mt-1 text-sm text-[#62666D]">{detail.taxLine}</p>
                        <dl className="mt-4 grid gap-2 text-sm">
                            {detail.specs.map((spec) => <div key={spec.label} className="flex justify-between gap-3"><dt className="text-[#62666D]">{spec.label}</dt><dd>{spec.value}</dd></div>)}
                            <div className="flex justify-between gap-3"><dt className="text-[#62666D]">Lead time</dt><dd>{detail.leadTime}</dd></div>
                            <div className="flex justify-between gap-3"><dt className="text-[#62666D]">Pengiriman</dt><dd>{detail.shipping}</dd></div>
                            {detail.quote.expires && <div className="flex justify-between gap-3"><dt className="text-[#62666D]">Berlaku sampai</dt><dd>{detail.quote.expires}</dd></div>}
                        </dl>
                        <div className="mt-5 rounded-2xl bg-[#F8F8F8] p-4 text-sm">
                            <div className="flex justify-between"><span>Harga / pcs</span><span>{detail.unitPrice ? rp(detail.unitPrice) : "Menyusul"}</span></div>
                            <div className="mt-2 flex justify-between font-semibold"><span>Total</span><span>{detail.quote.totalPending ? "Menyusul" : rp(detail.total)}</span></div>
                        </div>
                        {detail.pdfUrl && <a href={detail.pdfUrl} className="mt-4 text-sm font-semibold text-[#BA4C00]" target="_blank" rel="noreferrer">Unduh Quote.pdf</a>}
                        {detail.actionable && (
                            <div className="mt-5 grid grid-cols-2 gap-2">
                                <button type="button" disabled={busy} onClick={() => void decide("reject")} className="h-11 rounded-full border border-[#D9DCE1] text-sm font-semibold disabled:opacity-50">Tolak</button>
                                <button type="button" disabled={busy} onClick={() => void decide("accept")} className="h-11 rounded-full bg-[#FF8A00] text-sm font-semibold disabled:opacity-50">Setujui</button>
                            </div>
                        )}
                    </aside>
                </div>
            )}
        </div>
    );
}
