import { NextRequest } from "next/server";
import puppeteer from "puppeteer-core";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const allowedOrigins = new Set(
    [
        process.env.NEXT_PUBLIC_SITE_URL,
        "https://invoice.akirasogo.com",
        "http://localhost:3000",
    ].filter(Boolean)
);

const getCorsHeaders = (origin: string | null): Record<string, string> => {
    if (origin && allowedOrigins.has(origin)) {
        return {
            "Access-Control-Allow-Origin": origin,
            "Access-Control-Allow-Methods": "POST, OPTIONS",
            "Access-Control-Allow-Headers": "Content-Type",
            Vary: "Origin",
        };
    }
    return {};
};

export async function OPTIONS(req: NextRequest) {
    const headers = getCorsHeaders(req.headers.get("origin"));
    return new Response(null, { status: 204, headers });
}

type InvoicePdfState = {
    rows: Array<{ description: string; quantity: string; price: string }>;
    currency: string;
    taxEnabled: boolean;
    taxLabel: string;
    discountEnabled: boolean;
    discountLabel: string;
    dateFormat: string;
    poEnabled: boolean;
    shadingEnabled: boolean;
    shadingColor: string;
    invoiceDate: string;
    billedTo: string;
    from: string;
};

type InvoicePdfPayload = {
    state: InvoicePdfState;
    fields: Record<string, string>;
};

type PdfRequestBody = {
    data: InvoicePdfPayload;
    filename?: string;
};

const getBaseUrl = (req: NextRequest) => {
    const origin = req.headers.get("origin");
    if (origin) return origin;
    const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
    if (!host) return undefined;
    const proto = req.headers.get("x-forwarded-proto") ?? "https";
    return `${proto}://${host}`;
};

const sanitizeFilename = (value: string) =>
    value.trim().replace(/[^a-zA-Z0-9-_]+/g, "_") || "invoice";

export async function POST(req: NextRequest) {
    let browser: Awaited<ReturnType<typeof puppeteer.launch>> | undefined;

    try {
        const { data, filename }: PdfRequestBody = await req.json();
        if (!data?.state) {
            return new Response("Missing invoice data.", { status: 400 });
        }

        const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? getBaseUrl(req);
        if (!baseUrl) {
            return new Response("Missing site URL.", { status: 400 });
        }

        const url = new URL("/", baseUrl);
        url.searchParams.set("print", "1");

        const nodeMajor = Number.parseInt(process.versions.node.split(".")[0] ?? "18", 10);
        if (!process.env.AWS_EXECUTION_ENV && !process.env.AWS_LAMBDA_JS_RUNTIME) {
            process.env.AWS_EXECUTION_ENV =
                nodeMajor >= 20 ? "AWS_Lambda_nodejs20.x" : "AWS_Lambda_nodejs18.x";
        }

        const chromium = (await import("@sparticuz/chromium")).default;
        const executablePath =
            process.env.CHROME_EXECUTABLE_PATH ?? (await chromium.executablePath());
        if (!executablePath) {
            return new Response("Chromium executable not found.", { status: 500 });
        }

        browser = await puppeteer.launch({
            args: chromium.args,
            executablePath,
            headless: chromium.headless,
        });

        const page = await browser.newPage();
        const cookieHeader = req.headers.get("cookie");
        const protectionBypass =
            process.env.VERCEL_PROTECTION_BYPASS ??
            process.env.VERCEL_AUTOMATION_BYPASS_SECRET;
        const extraHeaders: Record<string, string> = {};
        if (cookieHeader) {
            extraHeaders.cookie = cookieHeader;
        }
        if (protectionBypass) {
            extraHeaders["x-vercel-protection-bypass"] = protectionBypass;
        }
        if (Object.keys(extraHeaders).length > 0) {
            await page.setExtraHTTPHeaders(extraHeaders);
        }
        if (protectionBypass) {
            const hostname = new URL(baseUrl).hostname;
            await page.setCookie({
                name: "__vercel_protection_bypass",
                value: protectionBypass,
                domain: hostname,
                path: "/",
                httpOnly: true,
                secure: true,
                sameSite: "Lax",
            });
        }
        await page.goto(url.toString(), { waitUntil: "networkidle0" });
        await page.waitForFunction(
            () => typeof (window as { __setInvoicePdfData__?: unknown }).__setInvoicePdfData__ === "function",
            { timeout: 15000 }
        );

        await page.evaluate((payload) => {
            (window as { __PDF_READY__?: boolean }).__PDF_READY__ = false;
            (window as { __setInvoicePdfData__?: (data: InvoicePdfPayload) => void })
                .__setInvoicePdfData__?.(payload);
        }, data);

        await page.waitForFunction(
            () => (window as { __PDF_READY__?: boolean }).__PDF_READY__ === true,
            { timeout: 20000 }
        );

        await page.emulateMediaType("print");

        await page.evaluate(() => {
            const sheet = document.querySelector(".invoice-sheet");
            if (!sheet) return;
            document.body.innerHTML = "";
            document.body.style.margin = "0";
            document.body.style.background = "white";
            document.body.appendChild(sheet);
        });

        const rect = await page.evaluate(() => {
            const sheet = document.querySelector(".invoice-sheet");
            if (!sheet) return { width: 0, height: 0 };
            const { width, height } = sheet.getBoundingClientRect();
            return { width: Math.ceil(width), height: Math.ceil(height) };
        });

        if (!rect.width || !rect.height) {
            return new Response("Invoice sheet not found.", { status: 500 });
        }

        const pdf = await page.pdf({
            width: `${rect.width}px`,
            height: `${rect.height}px`,
            printBackground: true,
            preferCSSPageSize: true,
        });

        const safeName = sanitizeFilename(filename ?? "invoice");
        const corsHeaders = getCorsHeaders(req.headers.get("origin"));
        const pdfBuffer = Buffer.from(pdf);
        return new Response(pdfBuffer, {
            headers: {
                "Content-Type": "application/pdf",
                "Content-Disposition": `attachment; filename="${safeName}.pdf"`,
                "Cache-Control": "no-store",
                ...corsHeaders,
            },
        });
    } catch (error) {
        console.error(error);
        return new Response("Failed to generate PDF.", { status: 500 });
    } finally {
        if (browser) {
            await browser.close();
        }
    }
}
