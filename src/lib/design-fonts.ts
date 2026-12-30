import { loadTemplateCatalog, templateAssetUrl } from "@/lib/design-templates";
import type { CurveData, SerializedFabric } from "@/lib/fabric";

const SYSTEM_FONTS = ["Arial", "Georgia", "Times New Roman", "Courier New", "Verdana", "Trebuchet MS", "Impact"];

/** Google Fonts offered in the editor, with the styles loaded up front. */
const EDITOR_GOOGLE_FONTS: Record<string, string> = {
    "Poppins": "300,400,400i,500,600,700,700i",
    "Roboto": "300,400,400i,500,600,700,700i,900",
    "Abhaya Libre": "400,500,600,700,800",
    "Acme": "",
    "Alfa Slab One": "",
    "Allura": "",
    "Caveat Brush": "",
    "Courgette": "",
    "Londrina Solid": "",
    "Mr Dafoe": "",
    "Oswald": "400,700",
};

/** Google Fonts used by templates. They are requested only when a design needs them. */
const TEMPLATE_GOOGLE_FONTS = new Set([
    "Abril Fatface", "Alex Brush", "Alkatra", "Barlow", "Bebas Neue", "Berkshire Swash", "Birthstone",
    "Cookie", "Damion", "Fredoka", "Gelasio", "Gloock", "Great Vibes", "Hind Siliguri", "Inter",
    "Kaushan Script", "Kurale", "Lato", "Lobster", "Montserrat", "Pacifico", "Patrick Hand",
    "Philosopher", "Playfair Display", "Plus Jakarta Sans", "Poetsen One", "Questrial", "Roboto Mono",
    "Source Sans 3", "Vibur", "Yellowtail",
]);

export const FONTS = [...Object.keys(EDITOR_GOOGLE_FONTS), ...SYSTEM_FONTS];

const familyParam = (family: string, styles: string) => `${family.replace(/ /g, "+")}${styles ? `:${styles}` : ""}`;
const googleFontsUrl = (families: string[]) => `https://fonts.googleapis.com/css?family=${families.join("|")}&display=swap`;

export const GOOGLE_FONTS_URL = googleFontsUrl(Object.entries(EDITOR_GOOGLE_FONTS).map(([family, styles]) => familyParam(family, styles)));

const FONT_TIMEOUT_MS = 6000;
const registered = new Map<string, Promise<void>>();

function loadStylesheet(href: string) {
    return new Promise<void>((resolve, reject) => {
        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = href;
        link.onload = () => resolve();
        link.onerror = () => {
            link.remove();
            reject(new Error("Font gagal dimuat."));
        };
        document.head.appendChild(link);
    });
}

async function registerFont(family: string) {
    if (TEMPLATE_GOOGLE_FONTS.has(family)) {
        // The v1 API silently skips styles a family does not have.
        await loadStylesheet(googleFontsUrl([familyParam(family, "300,400,400i,500,600,700,700i,800,900")]));
        return;
    }
    const { fonts } = await loadTemplateCatalog();
    const font = fonts.find((f) => f.family === family);
    if (!font) return;
    document.fonts.add(new FontFace(family, `url("${templateAssetUrl(font.src)}")`));
}

function register(family: string) {
    if (FONTS.includes(family)) return Promise.resolve();
    let pending = registered.get(family);
    if (!pending) {
        pending = registerFont(family).catch((error: unknown) => {
            registered.delete(family);
            throw error;
        });
        registered.set(family, pending);
    }
    return pending;
}

export async function ensureFont(font: string, weight: string | number = "normal", style = "normal") {
    if (!document.fonts) return;
    let timer: number | undefined;
    try {
        await Promise.race([
            register(font).then(() => document.fonts.load(`${style || "normal"} ${weight || "normal"} 32px "${font}"`)),
            new Promise((resolve) => { timer = window.setTimeout(resolve, FONT_TIMEOUT_MS); }),
        ]);
    } catch {
        // The browser falls back to an installed font when a web font is unavailable.
    } finally {
        window.clearTimeout(timer);
    }
}

/** Loads every font face used by a set of serialized objects, including nested ones. */
export async function ensureObjectFonts(objects: SerializedFabric[]) {
    const faces = new Map<string, [string, string | number, string]>();
    const add = (family: unknown, weight: unknown, style: unknown) => {
        if (typeof family !== "string" || !family) return;
        const face: [string, string | number, string] = [family, (weight as string | number) || "normal", String(style || "normal")];
        faces.set(face.join("|"), face);
    };
    const collect = (list: SerializedFabric[]) => {
        for (const o of list) {
            add(o.fontFamily, o.fontWeight, o.fontStyle);
            const curve = o.curve as CurveData | undefined;
            if (curve) add(curve.fontFamily, curve.fontWeight, "normal");
            if (Array.isArray(o.objects)) collect(o.objects as SerializedFabric[]);
        }
    };
    collect(objects);
    await Promise.all([...faces.values()].map((face) => ensureFont(...face)));
}
