const PAPER_URL = "https://www.kitalabel.com/wp-json/kitalabel/v1/final-cost-calculation";
const FILM_URL = "https://www.kitalabel.com/wp-json/kitalabel/v1/inkjet/final-cost-calculation";

const MATERIALS = new Set(["paper_white", "film_white", "film_silver", "film_trans"]);
const SHAPES = new Set(["Circle", "Rectangle", "Square", "Custom"]);
const PACKING = new Set(["sheet", "roll"]);
const ARAH = new Set(["arah_1", "arah_2", "arah_3", "arah_4"]);

type Body = {
    engine?: string;
    payload?: Record<string, unknown>;
};

export async function POST(request: Request) {
    let body: Body;
    try {
        body = await request.json() as Body;
    } catch {
        return Response.json({ error: "invalid" }, { status: 400 });
    }

    const payload = body.payload;
    if (!payload || (body.engine !== "paper" && body.engine !== "film")) {
        return Response.json({ error: "invalid" }, { status: 400 });
    }

    const material = String(payload.material_id ?? "");
    const shape = String(payload.shape ?? "");
    const packing = String(payload.output ?? "");
    const arah = String(payload.arah_cetak ?? "");
    const width = Number(payload.size_across);
    const height = Number(payload.size_around);
    if (!MATERIALS.has(material) || !SHAPES.has(shape) || !PACKING.has(packing) || !ARAH.has(arah) || !(width > 0) || !(height > 0)) {
        return Response.json({ error: "invalid" }, { status: 400 });
    }
    if ((body.engine === "paper") !== (material === "paper_white")) {
        return Response.json({ error: "invalid" }, { status: 400 });
    }

    const upstream = await fetch(body.engine === "paper" ? PAPER_URL : FILM_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        cache: "no-store",
    });
    if (!upstream.ok) return Response.json({ error: "upstream" }, { status: 502 });
    return Response.json(await upstream.json());
}
