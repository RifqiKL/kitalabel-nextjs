import { CUSTOM_PROPS, type CurveData, type FabricLib, type FabricObject, type SerializedFabric } from "@/lib/fabric";

const CENTER = { originX: "center", originY: "center" };

function layoutAuto(fabric: FabricLib, chars: FabricObject[], data: CurveData) {
    const total = chars.reduce((sum, c) => sum + c.width, 0);
    const radius = Math.max(data.fontSize * 4, total / (Math.PI * 0.85));
    let offset = -total / 2;
    for (const char of chars) {
        const angle = (offset + char.width / 2) / radius;
        offset += char.width;
        const a = data.reverse ? Math.PI / 2 - angle : -Math.PI / 2 + angle;
        char.setPositionByOrigin(new fabric.Point(Math.cos(a) * radius, Math.sin(a) * radius), "center", "center");
        char.set({ angle: (data.reverse ? -angle : angle) * 180 / Math.PI });
        char.setCoords();
    }
}

/** Fixed-radius layout matching NB Designer's curved text, where each letter is anchored at its top-left corner. */
function layoutFixed(chars: FabricObject[], radius: number, spacing: number, reverse: boolean) {
    const total = chars.reduce((sum, c) => sum + c.width + spacing, -spacing);
    const direction = reverse ? -1 : 1;
    let angle = -direction * (total / 2) / radius;
    for (const char of chars) {
        char.set({
            originX: "left",
            originY: "top",
            left: direction * Math.sin(angle) * radius,
            top: -direction * Math.cos(angle) * radius,
            angle: angle * 180 / Math.PI,
        });
        char.setCoords();
        angle += direction * (char.width + spacing) / radius;
    }
}

export function createCurvedText(fabric: FabricLib, data: CurveData): FabricObject {
    const stroke = data.stroke && data.strokeWidth ? { stroke: data.stroke, strokeWidth: data.strokeWidth, paintFirst: "stroke" } : {};
    const chars = [...String(data.text)].map((char) => new fabric.Text(char === " " ? "\u00a0" : char, {
        ...CENTER,
        ...stroke,
        fontSize: data.fontSize,
        fontFamily: data.fontFamily,
        fontWeight: data.fontWeight ?? "normal",
        fill: data.fill,
    }));
    if (!chars.length) throw new Error("Teks melengkung tidak boleh kosong.");
    if (data.radius && data.radius > 0) layoutFixed(chars, data.radius, data.spacing ?? 0, data.reverse);
    else layoutAuto(fabric, chars, data);
    return new fabric.Group(chars, { ...CENTER, curve: data });
}

/**
 * Templates store curved text as an empty group with curve data, because letter
 * widths can only be measured in the browser. Fills in those groups in place.
 */
export function expandCurvedText(fabric: FabricLib, objects: SerializedFabric[]) {
    for (const o of objects) {
        if (!Array.isArray(o.objects)) continue;
        const children = o.objects as SerializedFabric[];
        if (o.curve && !children.length) {
            // The stored origin and position stay as they are, so the group keeps its anchor.
            const { objects: letters, width, height } = createCurvedText(fabric, o.curve as CurveData).toObject(CUSTOM_PROPS);
            Object.assign(o, { objects: letters, width, height });
        } else {
            expandCurvedText(fabric, children);
        }
    }
}
