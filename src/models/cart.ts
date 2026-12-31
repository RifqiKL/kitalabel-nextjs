export type CartSpec = {
    shape: string;
    width: number;
    height: number;
    material: string;
    laminasi: string;
    output: string;
    arah: string;
    variants: number;
};

export type CartFile = {
    index: number;
    name: string;
    fileName: string;
    previewUrl: string;
    quantity: number;
};

export type CartItem = {
    key: string;
    productId: number;
    variationId: number;
    name: string;
    studio: boolean;
    legacyStudio: boolean;
    selected: boolean;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
    note: string;
    spec: CartSpec;
    files: CartFile[];
    uploadedCount: number;
    filesComplete: boolean;
    editUrl: string;
};

export type CartPayload = {
    items: CartItem[];
    count: number;
    selectedCount: number;
    selectedQuantity: number;
    subtotal: number;
    tax: number;
    shippingLabel: string;
    total: number;
    checkoutReady: boolean;
    checkoutBlockers: string[];
    loggedIn: boolean;
};

export type SessionUser = {
    id: number;
    name: string;
    email: string;
};

export type SessionPayload = {
    loggedIn: boolean;
    user: SessionUser | null;
    checkoutUrl: string;
    cartUrl: string;
};

export type StudioQuote = {
    revision: string;
    eligible: boolean;
    rfq: boolean;
    quantity: number;
    pricePerPcs: number;
    total: number;
    displayTotal: string;
    displayUnit: string;
    message: string;
};

export type ProcessResult = CartPayload & {
    cartKey?: string;
    folder?: string;
    replayed?: boolean;
    needsConfirm?: boolean;
    needsQuote?: boolean;
    quote?: StudioQuote;
    message?: string;
};

export const emptyCart = (): CartPayload => ({
    items: [],
    count: 0,
    selectedCount: 0,
    selectedQuantity: 0,
    subtotal: 0,
    tax: 0,
    shippingLabel: "Dipilih saat checkout",
    total: 0,
    checkoutReady: false,
    checkoutBlockers: [],
    loggedIn: false,
});
