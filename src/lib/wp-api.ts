import type { CartPayload, ProcessResult, SessionPayload, StudioQuote } from "@/models/cart";
import type { DesignDocument, LabelSpec } from "@/models/design-studio";
import type {
    AddressInput,
    AddressesPayload,
    BusinessPayload,
    DashboardPayload,
    OrderDetail,
    OrdersPayload,
    ProfilePayload,
    QuoteDetail,
    QuotesPayload,
} from "@/models/dashboard";

export class WpApiError extends Error {
    status: number;
    constructor(message: string, status: number) {
        super(message);
        this.status = status;
    }
}

type Json = Record<string, unknown>;

function publicApiMessage(message: string | undefined, status: number) {
    if (!message || message.includes("<") || /critical error/i.test(message)) {
        return status >= 500 ? "Keranjang gagal diproses. Coba lagi." : "Permintaan gagal.";
    }
    return message;
}

function rewritePreview(url: string) {
    const marker = "/wp-json/kitalabel/v1/";
    const index = url.indexOf(marker);
    return index >= 0 ? `/api/wp/${url.slice(index + marker.length)}` : url;
}

function rewriteCart(cart: CartPayload): CartPayload {
    return {
        ...cart,
        items: cart.items.map((item) => ({
            ...item,
            files: item.files.map((file) => ({ ...file, previewUrl: file.previewUrl ? rewritePreview(file.previewUrl) : "" })),
        })),
    };
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const response = await fetch(`/api/wp/${path.replace(/^\/+/, "")}`, {
        ...init,
        credentials: "include",
        headers: {
            Accept: "application/json",
            ...(init.body ? { "Content-Type": "application/json" } : {}),
            ...init.headers,
        },
        cache: "no-store",
    });
    const data = await response.json().catch(() => null) as (T & { message?: string }) | null;
    if (!response.ok) {
        throw new WpApiError(publicApiMessage(data?.message, response.status), response.status);
    }
    if (!data) throw new WpApiError("Respons tidak valid.", 502);
    return data;
}

export async function fetchSession() {
    return request<SessionPayload>("session");
}

export async function fetchCart() {
    return rewriteCart(await request<CartPayload>("cart"));
}

export async function updateCartItem(key: string, body: Json) {
    return rewriteCart(await request<CartPayload>(`cart/items/${encodeURIComponent(key)}`, {
        method: "PATCH",
        body: JSON.stringify(body),
    }));
}

export async function removeCartItem(key: string) {
    return rewriteCart(await request<CartPayload>(`cart/items/${encodeURIComponent(key)}`, { method: "DELETE" }));
}

export async function loginAccount(email: string, password: string, remember: boolean) {
    return request<SessionPayload>("auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password, remember }),
    });
}

export async function logoutAccount() {
    return request<SessionPayload>("auth/logout", { method: "POST", body: JSON.stringify({}) });
}

export async function fetchStudioDesign(cartKey: string) {
    return request<{ cartKey: string; folder: string; document: DesignDocument }>(`studio/design/${encodeURIComponent(cartKey)}`);
}

export async function processStudio(body: {
    operationId: string;
    document: DesignDocument;
    previews: string[];
    cartKey?: string;
    revision?: string;
    acceptRevision?: string;
}) {
    const result = await request<ProcessResult>("studio/process", {
        method: "POST",
        body: JSON.stringify(body),
    });
    return result.items ? { ...result, ...rewriteCart(result) } : result;
}

export async function quoteStudio(body: {
    phone: string;
    notes?: string;
    document: DesignDocument;
    previews: string[];
}) {
    return request<{ orderId: number; redirect: string }>("studio/quote", {
        method: "POST",
        body: JSON.stringify(body),
    });
}

export async function priceStudio(spec: LabelSpec) {
    return request<StudioQuote>("studio/price", {
        method: "POST",
        body: JSON.stringify({ spec }),
    });
}

export async function fetchDashboard() {
    return request<DashboardPayload>("account");
}

export async function fetchOrders() {
    return request<OrdersPayload>("account/orders");
}

export async function fetchOrder(id: number) {
    return request<OrderDetail>(`account/orders/${id}`);
}

export async function reorderOrder(id: number) {
    const result = await request<CartPayload & { message?: string }>(`account/orders/${id}/reorder`, {
        method: "POST",
        body: JSON.stringify({}),
    });
    return { ...rewriteCart(result), message: result.message };
}

export async function fetchQuotes() {
    return request<QuotesPayload>("account/quotes");
}

export async function fetchQuote(id: number) {
    return request<QuoteDetail>(`account/quotes/${id}`);
}

export async function decideQuote(id: number, decision: "accept" | "reject", note = "") {
    return request<{ status: string; message: string }>(`account/quotes/${id}/decide`, {
        method: "POST",
        body: JSON.stringify({ decision, note }),
    });
}

export async function fetchAddresses() {
    return request<AddressesPayload>("account/addresses");
}

export async function saveAddress(body: AddressInput, id?: number) {
    return request<AddressesPayload>(id ? `account/addresses/${id}` : "account/addresses", {
        method: id ? "PATCH" : "POST",
        body: JSON.stringify(body),
    });
}

export async function deleteAddress(id: number) {
    return request<AddressesPayload>(`account/addresses/${id}`, { method: "DELETE" });
}

export async function defaultAddress(id: number) {
    return request<AddressesPayload>(`account/addresses/${id}/default`, {
        method: "POST",
        body: JSON.stringify({}),
    });
}

export async function fetchBusiness() {
    return request<BusinessPayload>("account/business");
}

export async function saveBusiness(body: Record<string, unknown>) {
    return request<BusinessPayload>("account/business", {
        method: "PATCH",
        body: JSON.stringify(body),
    });
}

export async function fetchProfile() {
    return request<ProfilePayload>("account/profile");
}

export async function saveProfile(body: Record<string, unknown>) {
    return request<ProfilePayload>("account/profile", {
        method: "PATCH",
        body: JSON.stringify(body),
    });
}
