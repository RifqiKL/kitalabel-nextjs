export type Point = { x: number; y: number };
export type FabricProps = Record<string, unknown>;

export interface FabricObject {
    type: string;
    id: string;
    name: string;
    left: number;
    top: number;
    width: number;
    height: number;
    scaleX: number;
    scaleY: number;
    angle: number;
    flipX: boolean;
    flipY: boolean;
    fill: string | Record<string, unknown> | null;
    stroke: string | null;
    strokeWidth: number;
    opacity: number;
    visible: boolean;
    selectable: boolean;
    evented: boolean;
    locked?: boolean;
    text?: string;
    fontSize: number;
    fontFamily: string;
    fontWeight: string | number;
    fontStyle: string;
    underline: boolean;
    linethrough: boolean;
    textAlign: string;
    charSpacing: number;
    lineHeight: number;
    isEditing?: boolean;
    editable: boolean;
    dirty: boolean;
    shadow: { color: string; blur: number; offsetX: number; offsetY: number } | null;
    clipPath: FabricObject | null;
    absolutePositioned?: boolean;
    curve?: CurveData;
    cropX: number;
    cropY: number;
    group?: FabricObject;
    canvas?: FabricCanvas;
    set(props: FabricProps): FabricObject;
    setCoords(): void;
    getCenterPoint(): Point;
    setPositionByOrigin(point: Point, x: string, y: string): void;
    getBoundingRect(absolute?: boolean, calculate?: boolean): { left: number; top: number; width: number; height: number };
    getObjects(): FabricObject[];
    toObject(properties?: string[]): SerializedFabric;
    destroy(): FabricObject;
    exitEditing(): void;
    enterEditing(): void;
    initDimensions(): void;
    getSrc?(): string;
}

export type SerializedFabric = { type: string; [key: string]: unknown };
export type CurveData = {
    text: string;
    fontSize: number;
    fontFamily: string;
    fill: string;
    reverse: boolean;
    /** Fixed arc radius. When omitted, the radius adapts to the text length. */
    radius?: number;
    spacing?: number;
    fontWeight?: string | number;
    stroke?: string | null;
    strokeWidth?: number;
};

export type FabricEvent = {
    target?: FabricObject;
    path?: FabricObject;
    e?: MouseEvent | TouchEvent;
    pointer?: Point;
};

export interface FabricCanvas {
    width: number;
    height: number;
    backgroundColor: string;
    clipPath: FabricObject | null;
    isDrawingMode: boolean;
    freeDrawingBrush: { color: string; width: number };
    selection: boolean;
    upperCanvasEl: HTMLCanvasElement;
    lowerCanvasEl: HTMLCanvasElement;
    wrapperEl: HTMLElement;
    on(event: string, handler: (event: FabricEvent) => void): FabricCanvas;
    add(...objects: FabricObject[]): FabricCanvas;
    remove(...objects: FabricObject[]): FabricCanvas;
    insertAt(object: FabricObject, index: number, nonSplicing?: boolean): FabricCanvas;
    getObjects(): FabricObject[];
    getActiveObject(): FabricObject | undefined;
    getActiveObjects(): FabricObject[];
    setActiveObject(object: FabricObject): FabricCanvas;
    discardActiveObject(): FabricCanvas;
    moveTo(object: FabricObject, index: number): FabricCanvas;
    requestRenderAll(): FabricCanvas;
    renderAll(): FabricCanvas;
    setDimensions(dimensions: { width: number; height: number }): FabricCanvas;
    setZoom(zoom: number): FabricCanvas;
    getZoom(): number;
    calcOffset(): void;
    toObject(properties?: string[]): { objects: SerializedFabric[] };
    toCanvasElement(multiplier?: number, cropping?: { left?: number; top?: number; width?: number; height?: number }): HTMLCanvasElement;
    getPointer(event: Event): Point;
    dispose(): void;
}

type Constructor<T extends unknown[] = [FabricProps?]> = new (...args: T) => FabricObject;

export interface FabricLib {
    version: string;
    Object: { NUM_FRACTION_DIGITS: number };
    Canvas: new (element: HTMLCanvasElement, options?: FabricProps) => FabricCanvas;
    StaticCanvas: new (element: HTMLCanvasElement, options?: FabricProps) => FabricCanvas;
    Rect: Constructor;
    Ellipse: Constructor;
    Triangle: Constructor;
    Text: Constructor<[string, FabricProps?]>;
    Textbox: Constructor<[string, FabricProps?]>;
    Line: Constructor<[number[], FabricProps?]>;
    Polygon: Constructor<[Point[], FabricProps?]>;
    Path: Constructor<[string, FabricProps?]>;
    Group: Constructor<[FabricObject[], FabricProps?]>;
    ActiveSelection: Constructor<[FabricObject[], FabricProps?]>;
    Image: Constructor<[HTMLImageElement | HTMLCanvasElement, FabricProps?]>;
    Shadow: new (options: FabricProps) => FabricObject["shadow"];
    Point: new (x: number, y: number) => Point;
    PencilBrush: new (canvas: FabricCanvas) => { color: string; width: number };
    util: {
        enlivenObjects(objects: SerializedFabric[], callback: (objects: FabricObject[]) => void): void;
        groupSVGElements(objects: FabricObject[], options?: FabricProps): FabricObject;
    };
    loadSVGFromString(svg: string, callback: (objects: FabricObject[], options: FabricProps) => void): void;
}

let loading: Promise<FabricLib> | null = null;

export function loadFabric(): Promise<FabricLib> {
    if (!loading) {
        loading = import("fabric").then((mod) => {
            const m = mod as unknown as { fabric?: FabricLib; default?: { fabric?: FabricLib } };
            const fabric = m.fabric ?? m.default?.fabric;
            if (!fabric) throw new Error("Fabric.js gagal dimuat.");
            // The default of two decimals visibly distorts small scale factors.
            fabric.Object.NUM_FRACTION_DIGITS = 4;
            return fabric;
        }).catch((error: unknown) => {
            loading = null;
            throw error;
        });
    }
    return loading;
}

export const CUSTOM_PROPS = ["id", "name", "locked", "selectable", "evented", "editable", "curve"];

export function enliven(fabric: FabricLib, objects: SerializedFabric[]): Promise<FabricObject[]> {
    return new Promise((resolve, reject) => {
        const timer = window.setTimeout(() => reject(new Error("Elemen desain terlalu lama dimuat.")), 30000);
        try {
            fabric.util.enlivenObjects(JSON.parse(JSON.stringify(objects)) as SerializedFabric[], (result) => {
                window.clearTimeout(timer);
                if (result.length !== objects.length) {
                    reject(new Error("Sebagian elemen desain gagal dimuat."));
                    return;
                }
                resolve(result);
            });
        } catch (error) {
            window.clearTimeout(timer);
            reject(error);
        }
    });
}
