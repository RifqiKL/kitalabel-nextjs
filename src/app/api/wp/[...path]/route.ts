const WP_ORIGIN = (process.env.WP_ORIGIN || "http://localhost:8080").replace(/\/+$/, "");

const HOP = new Set([
    "connection", "keep-alive", "proxy-authenticate", "proxy-authorization", "te", "trailers",
    "transfer-encoding", "upgrade", "host", "content-length", "forwarded", "x-real-ip",
    "x-forwarded-for", "x-forwarded-host", "x-forwarded-proto", "x-forwarded-port", "x-forwarded-prefix",
]);

async function proxy(request: Request, path: string[]) {
    const incoming = new URL(request.url);
    const target = new URL(`/wp-json/kitalabel/v1/${path.join("/")}${incoming.search}`, WP_ORIGIN);
    const headers = new Headers();
    request.headers.forEach((value, key) => {
        if (!HOP.has(key.toLowerCase())) headers.set(key, value);
    });
    headers.set("X-KL-Next", "1");
    headers.set("Accept", request.headers.get("accept") || "*/*");

    const upstream = await fetch(target, {
        method: request.method,
        headers,
        body: request.method === "GET" || request.method === "HEAD" ? undefined : await request.arrayBuffer(),
        redirect: "manual",
        cache: "no-store",
    });

    const responseHeaders = new Headers();
    upstream.headers.forEach((value, key) => {
        if (key.toLowerCase() === "set-cookie" || HOP.has(key.toLowerCase())) return;
        responseHeaders.set(key, value);
    });
    const cookies = typeof upstream.headers.getSetCookie === "function" ? upstream.headers.getSetCookie() : [];
    for (const cookie of cookies) {
        responseHeaders.append("Set-Cookie", cookie.replace(/;\s*Secure/gi, "").replace(/;\s*Domain=[^;]*/gi, ""));
    }

    return new Response(upstream.body, { status: upstream.status, headers: responseHeaders });
}

type Ctx = { params: Promise<{ path: string[] }> };

export async function GET(request: Request, context: Ctx) {
    return proxy(request, (await context.params).path);
}
export async function POST(request: Request, context: Ctx) {
    return proxy(request, (await context.params).path);
}
export async function PATCH(request: Request, context: Ctx) {
    return proxy(request, (await context.params).path);
}
export async function DELETE(request: Request, context: Ctx) {
    return proxy(request, (await context.params).path);
}
