export type AccountUser = {
    id: number;
    name: string;
    email: string;
    firstName: string;
    lastName: string;
    phone: string;
};

export type OrderCard = {
    id: number;
    number: string;
    statusKey: string;
    statusLabel: string;
    product: string;
    variant: string;
    quantity: number;
    date: string;
    total: number;
    canPay: boolean;
    canTrack: boolean;
    canReorder: boolean;
    paymentUrl: string;
};

export type RecentOrder = {
    id: number;
    number: string;
    kind: "order" | "quote";
    product: string;
    variant: string;
    date: string;
    statusKey: string;
    statusLabel: string;
    total: number;
    totalPending: boolean;
};

export type DashboardPayload = {
    user: AccountUser;
    firstName: string;
    today: string;
    profilePct: number;
    accountPct: number;
    counts: { orders: number; quotes: number };
    metrics: {
        paidTotal: number;
        paidCount: number;
        paid90Count: number;
        deltaPct: number | null;
        average: number;
        lastOrder: OrderCard | null;
    };
    unpaid: { count: number; total: number; orders: OrderCard[] };
    recent: RecentOrder[];
};

export type OrdersPayload = {
    items: OrderCard[];
    counts: { all: number; pending: number; processing: number; completed: number };
};

export type OrderDetail = {
    order: OrderCard;
    items: {
        name: string;
        quantity: number;
        size: string;
        specs: { label: string; value: string }[];
        files: { name: string; url: string }[];
    }[];
    timeline: { key: string; label: string; done: boolean; date: string }[];
    summary: { subtotal: number; shipping: number; tax: number; total: number };
    invoiceUrl: string;
};

export type QuoteCard = {
    id: number;
    number: string;
    kind: "new" | "reorder";
    status: string;
    statusLabel: string;
    product: string;
    spec: string;
    quantity: number;
    date: string;
    expires: string;
    total: number;
    totalPending: boolean;
};

export type QuotesPayload = {
    fresh: QuoteCard[];
    reorder: QuoteCard[];
    counts: { fresh: number; reorder: number };
};

export type QuoteDetail = {
    quote: QuoteCard;
    specs: { label: string; value: string }[];
    leadTime: string;
    shipping: string;
    unitPrice: number;
    total: number;
    taxLine: string;
    pdfUrl: string;
    actionable: boolean;
};

export type AddressItem = {
    id: number;
    name: string;
    firstName: string;
    lastName: string;
    company: string;
    address1: string;
    address2: string;
    city: string;
    state: string;
    postcode: string;
    phone: string;
    isDefault: boolean;
};

export type AddressesPayload = {
    items: AddressItem[];
    max: number;
};

export type AddressInput = Omit<AddressItem, "id" | "name">;

export type BusinessData = {
    company: string;
    industry: string;
    industryOther: string;
    role: string;
    decisionMaker: string;
    volume: string;
    sku: string;
    obstacles: string[];
    obstacleOther: string;
    mainProduct: string;
    productType: string;
    packaging: string;
    storage: string;
    applyMethod: string;
    designStatus: string;
    storeUrl: string;
    source: string;
};

export type BusinessPayload = {
    data: BusinessData;
    eval: {
        pct: number;
        filled: number;
        hint: string;
        complete: boolean;
        sections: Record<string, boolean>;
        extraCount: number;
    };
    options: Record<string, Record<string, string>>;
};

export type ProfilePayload = {
    firstName: string;
    lastName: string;
    displayName: string;
    email: string;
    phone: string;
    filled: number;
    total: number;
    pct: number;
};

export const compactRp = (amount: number) => {
    if (amount >= 1_000_000_000) {
        const n = amount / 1_000_000_000;
        return `Rp${n.toLocaleString("id-ID", { maximumFractionDigits: n >= 10 ? 1 : 2 })} M`;
    }
    if (amount >= 1_000_000) {
        const n = amount / 1_000_000;
        return `Rp${n.toLocaleString("id-ID", { maximumFractionDigits: n >= 10 ? 1 : 2 })} jt`;
    }
    return `Rp${Math.round(amount).toLocaleString("id-ID")}`;
};

export const statusTone = (key: string) => {
    if (key === "completed") return "bg-[#E8F8EE] text-[#157A3A]";
    if (key === "processing") return "bg-[#E8EEFF] text-[#1D4ED8]";
    if (key === "pending") return "bg-[#FFF4E6] text-[#BA4C00]";
    if (key === "quote") return "bg-[#F3E8FF] text-[#6D28D9]";
    return "bg-[#F3F4F6] text-[#4B5563]";
};
