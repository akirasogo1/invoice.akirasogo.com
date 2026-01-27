"use client";

import Image from "next/image";
import React, {
    useEffect,
    useLayoutEffect,
    useMemo,
    useRef,
    useState,
} from "react";
import PresetManager from "@/components/PresetManager";
import { PresetData } from "@/types/preset";

type Row = {
    description: string;
    quantity: string;
    price: string;
};

type InvoicePdfState = {
    rows: Row[];
    currency: string;
    taxEnabled: boolean;
    taxLabel: string;
    discountEnabled: boolean;
    discountLabel: string;
    dateFormat: string;
    poEnabled: boolean;
    shadingEnabled: boolean;
    shadingColor: string;
    paperTextureEnabled: boolean;
    invoiceDate: string;
    billedTo: string;
    from: string;
};

type InvoicePdfPayload = {
    state: InvoicePdfState;
    fields: Record<string, string>;
};

declare global {
    interface Window {
        __setInvoicePdfData__?: (data: InvoicePdfPayload) => void;
        __PDF_READY__?: boolean;
    }
}

const initialRows: Row[] = Array.from({ length: 1 }, (_, index) => ({
    description: "",
    quantity: "",
    price: "",
}));

const defaultNotesTop = `Dear Ms. Jane Doe,\n\nPlease find below a cost-breakdown for the recent work completed. Please make payment at your earliest convenience, and do not hesitate to contact me with any questions.\n\nMany thanks,\nYour Name`;

const defaultNotesBottom = `Many thanks for your custom! I look forward to doing business with you again in due course.\n\nPayment terms: to be received within 60 days.`;

const parseAmount = (value: string) => {
    const numeric = Number.parseFloat(value.replace(/[^0-9.-]/g, ""));
    return Number.isFinite(numeric) ? numeric : 0;
};

const currencySymbols: Record<string, string> = {
    USD: "$",
    EUR: "€",
    GBP: "£",
    JPY: "¥",
    AUD: "$",
    CAD: "$",
    CHF: "CHF",
    CNY: "¥",
    HKD: "$",
    SGD: "$",
    NZD: "$",
    SEK: "kr",
    NOK: "kr",
    DKK: "kr",
    INR: "₹",
    KRW: "₩",
    BRL: "R$",
    MXN: "$",
    ZAR: "R",
    AED: "د.إ",
    SAR: "﷼",
    TRY: "₺",
    PLN: "zł",
    CZK: "Kč",
    HUF: "Ft",
    RON: "lei",
    THB: "฿",
    IDR: "Rp",
    MYR: "RM",
    PHP: "₱",
    TWD: "NT$",
};

const paymentPresets: Record<string, Array<{ label: string; placeholder: string }>> = {
    USD: [
        { label: "Bank", placeholder: "Bank: First National Bank" },
        { label: "Account name", placeholder: "Account name: Your Company Name" },
        { label: "Routing number", placeholder: "Routing number: 021000021" },
        { label: "Account number", placeholder: "Account number: 000123456789" },
        { label: "Reference", placeholder: "Reference: Invoice number" },
        { label: "Payment link", placeholder: "Payment link: https://pay.yourcompany.com" },
    ],
    EUR: [
        { label: "Bank", placeholder: "Bank: Example Bank EU" },
        { label: "Account name", placeholder: "Account name: Your Company Name" },
        { label: "IBAN", placeholder: "IBAN: DE00 0000 0000 0000 0000 00" },
        { label: "BIC/SWIFT", placeholder: "BIC/SWIFT: DEUTDEFF" },
        { label: "Reference", placeholder: "Reference: Invoice number" },
        { label: "Payment link", placeholder: "Payment link: https://pay.yourcompany.com" },
    ],
    GBP: [
        { label: "Bank", placeholder: "Bank: Example Bank UK" },
        { label: "Account name", placeholder: "Account name: Your Company Name" },
        { label: "Sort code", placeholder: "Sort code: 00-00-00" },
        { label: "Account number", placeholder: "Account number: 12345678" },
        { label: "Reference", placeholder: "Reference: Invoice number" },
        { label: "Payment link", placeholder: "Payment link: https://pay.yourcompany.com" },
    ],
    JPY: [
        { label: "Bank", placeholder: "Bank: Example Bank JP" },
        { label: "Branch", placeholder: "Branch: Shibuya" },
        { label: "Account type", placeholder: "Account type: Ordinary" },
        { label: "Account number", placeholder: "Account number: 1234567" },
        { label: "Reference", placeholder: "Reference: Invoice number" },
        { label: "Payment link", placeholder: "Payment link: https://pay.yourcompany.com" },
    ],
    AUD: [
        { label: "Bank", placeholder: "Bank: Example Bank AU" },
        { label: "Account name", placeholder: "Account name: Your Company Name" },
        { label: "BSB", placeholder: "BSB: 000-000" },
        { label: "Account number", placeholder: "Account number: 12345678" },
        { label: "Reference", placeholder: "Reference: Invoice number" },
        { label: "Payment link", placeholder: "Payment link: https://pay.yourcompany.com" },
    ],
    CAD: [
        { label: "Bank", placeholder: "Bank: Example Bank CA" },
        { label: "Institution number", placeholder: "Institution number: 000" },
        { label: "Transit number", placeholder: "Transit number: 00000" },
        { label: "Account number", placeholder: "Account number: 0000000" },
        { label: "Reference", placeholder: "Reference: Invoice number" },
        { label: "Payment link", placeholder: "Payment link: https://pay.yourcompany.com" },
    ],
    CHF: [
        { label: "Bank", placeholder: "Bank: Example Bank CH" },
        { label: "Account name", placeholder: "Account name: Your Company Name" },
        { label: "IBAN", placeholder: "IBAN: CH00 0000 0000 0000 0000 0" },
        { label: "BIC/SWIFT", placeholder: "BIC/SWIFT: ZKBKCHZZ80A" },
        { label: "Reference", placeholder: "Reference: Invoice number" },
        { label: "Payment link", placeholder: "Payment link: https://pay.yourcompany.com" },
    ],
    CNY: [
        { label: "Bank", placeholder: "Bank: Example Bank CN" },
        { label: "Branch", placeholder: "Branch: Pudong" },
        { label: "Account name", placeholder: "Account name: Your Company Name" },
        { label: "Account number", placeholder: "Account number: 6222 0000 0000 0000" },
        { label: "Reference", placeholder: "Reference: Invoice number" },
        { label: "Payment link", placeholder: "Payment link: https://pay.yourcompany.com" },
    ],
    HKD: [
        { label: "Bank", placeholder: "Bank: Example Bank HK" },
        { label: "Branch code", placeholder: "Branch code: 000" },
        { label: "Account number", placeholder: "Account number: 000-000000-000" },
        { label: "SWIFT", placeholder: "SWIFT: HSBCHKHHHKH" },
        { label: "Reference", placeholder: "Reference: Invoice number" },
        { label: "Payment link", placeholder: "Payment link: https://pay.yourcompany.com" },
    ],
    SGD: [
        { label: "Bank", placeholder: "Bank: Example Bank SG" },
        { label: "Account name", placeholder: "Account name: Your Company Name" },
        { label: "Account number", placeholder: "Account number: 000-000-000" },
        { label: "SWIFT", placeholder: "SWIFT: DBSGSGSG" },
        { label: "Reference", placeholder: "Reference: Invoice number" },
        { label: "Payment link", placeholder: "Payment link: https://pay.yourcompany.com" },
    ],
    NZD: [
        { label: "Bank", placeholder: "Bank: Example Bank NZ" },
        { label: "Branch", placeholder: "Branch: 00-0000" },
        { label: "Account number", placeholder: "Account number: 0000000-00" },
        { label: "Account name", placeholder: "Account name: Your Company Name" },
        { label: "Reference", placeholder: "Reference: Invoice number" },
        { label: "Payment link", placeholder: "Payment link: https://pay.yourcompany.com" },
    ],
    SEK: [
        { label: "Bank", placeholder: "Bank: Example Bank SE" },
        { label: "Account name", placeholder: "Account name: Your Company Name" },
        { label: "IBAN", placeholder: "IBAN: SE00 0000 0000 0000 0000 00" },
        { label: "BIC/SWIFT", placeholder: "BIC/SWIFT: ESSESESS" },
        { label: "Reference", placeholder: "Reference: Invoice number" },
        { label: "Payment link", placeholder: "Payment link: https://pay.yourcompany.com" },
    ],
    NOK: [
        { label: "Bank", placeholder: "Bank: Example Bank NO" },
        { label: "Account name", placeholder: "Account name: Your Company Name" },
        { label: "IBAN", placeholder: "IBAN: NO00 0000 0000 000" },
        { label: "BIC/SWIFT", placeholder: "BIC/SWIFT: DNBANOKK" },
        { label: "Reference", placeholder: "Reference: Invoice number" },
        { label: "Payment link", placeholder: "Payment link: https://pay.yourcompany.com" },
    ],
    DKK: [
        { label: "Bank", placeholder: "Bank: Example Bank DK" },
        { label: "Account name", placeholder: "Account name: Your Company Name" },
        { label: "IBAN", placeholder: "IBAN: DK00 0000 0000 0000 00" },
        { label: "BIC/SWIFT", placeholder: "BIC/SWIFT: DABADKKK" },
        { label: "Reference", placeholder: "Reference: Invoice number" },
        { label: "Payment link", placeholder: "Payment link: https://pay.yourcompany.com" },
    ],
    INR: [
        { label: "Bank", placeholder: "Bank: Example Bank IN" },
        { label: "Account name", placeholder: "Account name: Your Company Name" },
        { label: "Account number", placeholder: "Account number: 000000000000" },
        { label: "IFSC", placeholder: "IFSC: ABCD0001234" },
        { label: "Reference", placeholder: "Reference: Invoice number" },
        { label: "Payment link", placeholder: "Payment link: https://pay.yourcompany.com" },
    ],
    KRW: [
        { label: "Bank", placeholder: "Bank: Example Bank KR" },
        { label: "Account name", placeholder: "Account name: Your Company Name" },
        { label: "Account number", placeholder: "Account number: 000-0000-0000" },
        { label: "SWIFT", placeholder: "SWIFT: KOEXKRSE" },
        { label: "Reference", placeholder: "Reference: Invoice number" },
        { label: "Payment link", placeholder: "Payment link: https://pay.yourcompany.com" },
    ],
    BRL: [
        { label: "Bank", placeholder: "Bank: Example Bank BR" },
        { label: "Agency", placeholder: "Agency: 0000" },
        { label: "Account number", placeholder: "Account number: 000000-0" },
        { label: "CPF/CNPJ", placeholder: "CPF/CNPJ: 000.000.000-00" },
        { label: "Reference", placeholder: "Reference: Invoice number" },
        { label: "Payment link", placeholder: "Payment link: https://pay.yourcompany.com" },
    ],
    MXN: [
        { label: "Bank", placeholder: "Bank: Example Bank MX" },
        { label: "Account name", placeholder: "Account name: Your Company Name" },
        { label: "CLABE", placeholder: "CLABE: 000000000000000000" },
        { label: "Account number", placeholder: "Account number: 0000000000" },
        { label: "Reference", placeholder: "Reference: Invoice number" },
        { label: "Payment link", placeholder: "Payment link: https://pay.yourcompany.com" },
    ],
    ZAR: [
        { label: "Bank", placeholder: "Bank: Example Bank ZA" },
        { label: "Branch code", placeholder: "Branch code: 000000" },
        { label: "Account number", placeholder: "Account number: 0000000000" },
        { label: "Account type", placeholder: "Account type: Current" },
        { label: "Reference", placeholder: "Reference: Invoice number" },
        { label: "Payment link", placeholder: "Payment link: https://pay.yourcompany.com" },
    ],
    AED: [
        { label: "Bank", placeholder: "Bank: Example Bank AE" },
        { label: "Account name", placeholder: "Account name: Your Company Name" },
        { label: "IBAN", placeholder: "IBAN: AE00 0000 0000 0000 0000 000" },
        { label: "SWIFT", placeholder: "SWIFT: ABDI AE AD" },
        { label: "Reference", placeholder: "Reference: Invoice number" },
        { label: "Payment link", placeholder: "Payment link: https://pay.yourcompany.com" },
    ],
    SAR: [
        { label: "Bank", placeholder: "Bank: Example Bank SA" },
        { label: "Account name", placeholder: "Account name: Your Company Name" },
        { label: "IBAN", placeholder: "IBAN: SA00 0000 0000 0000 0000 0000" },
        { label: "SWIFT", placeholder: "SWIFT: BICSSAJA" },
        { label: "Reference", placeholder: "Reference: Invoice number" },
        { label: "Payment link", placeholder: "Payment link: https://pay.yourcompany.com" },
    ],
    TRY: [
        { label: "Bank", placeholder: "Bank: Example Bank TR" },
        { label: "Account name", placeholder: "Account name: Your Company Name" },
        { label: "IBAN", placeholder: "IBAN: TR00 0000 0000 0000 0000 0000 00" },
        { label: "SWIFT", placeholder: "SWIFT: TGBATRIS" },
        { label: "Reference", placeholder: "Reference: Invoice number" },
        { label: "Payment link", placeholder: "Payment link: https://pay.yourcompany.com" },
    ],
    PLN: [
        { label: "Bank", placeholder: "Bank: Example Bank PL" },
        { label: "Account name", placeholder: "Account name: Your Company Name" },
        { label: "IBAN", placeholder: "IBAN: PL00 0000 0000 0000 0000 0000 00" },
        { label: "BIC/SWIFT", placeholder: "BIC/SWIFT: BPKOPLPW" },
        { label: "Reference", placeholder: "Reference: Invoice number" },
        { label: "Payment link", placeholder: "Payment link: https://pay.yourcompany.com" },
    ],
    CZK: [
        { label: "Bank", placeholder: "Bank: Example Bank CZ" },
        { label: "Account name", placeholder: "Account name: Your Company Name" },
        { label: "Account number", placeholder: "Account number: 000000-0000000000" },
        { label: "IBAN", placeholder: "IBAN: CZ00 0000 0000 0000 0000 0000" },
        { label: "Reference", placeholder: "Reference: Invoice number" },
        { label: "Payment link", placeholder: "Payment link: https://pay.yourcompany.com" },
    ],
    HUF: [
        { label: "Bank", placeholder: "Bank: Example Bank HU" },
        { label: "Account name", placeholder: "Account name: Your Company Name" },
        { label: "IBAN", placeholder: "IBAN: HU00 0000 0000 0000 0000 0000" },
        { label: "SWIFT", placeholder: "SWIFT: OTPVHUHB" },
        { label: "Reference", placeholder: "Reference: Invoice number" },
        { label: "Payment link", placeholder: "Payment link: https://pay.yourcompany.com" },
    ],
    RON: [
        { label: "Bank", placeholder: "Bank: Example Bank RO" },
        { label: "Account name", placeholder: "Account name: Your Company Name" },
        { label: "IBAN", placeholder: "IBAN: RO00 0000 0000 0000 0000 0000" },
        { label: "BIC/SWIFT", placeholder: "BIC/SWIFT: BRDEROBU" },
        { label: "Reference", placeholder: "Reference: Invoice number" },
        { label: "Payment link", placeholder: "Payment link: https://pay.yourcompany.com" },
    ],
    THB: [
        { label: "Bank", placeholder: "Bank: Example Bank TH" },
        { label: "Account name", placeholder: "Account name: Your Company Name" },
        { label: "Account number", placeholder: "Account number: 000-000-0000" },
        { label: "SWIFT", placeholder: "SWIFT: BKKBTHBK" },
        { label: "Reference", placeholder: "Reference: Invoice number" },
        { label: "Payment link", placeholder: "Payment link: https://pay.yourcompany.com" },
    ],
    IDR: [
        { label: "Bank", placeholder: "Bank: Example Bank ID" },
        { label: "Account name", placeholder: "Account name: Your Company Name" },
        { label: "Account number", placeholder: "Account number: 000000000000" },
        { label: "SWIFT", placeholder: "SWIFT: BMRIIDJA" },
        { label: "Reference", placeholder: "Reference: Invoice number" },
        { label: "Payment link", placeholder: "Payment link: https://pay.yourcompany.com" },
    ],
    MYR: [
        { label: "Bank", placeholder: "Bank: Example Bank MY" },
        { label: "Account name", placeholder: "Account name: Your Company Name" },
        { label: "Account number", placeholder: "Account number: 0000000000" },
        { label: "SWIFT", placeholder: "SWIFT: BIMBMYKL" },
        { label: "Reference", placeholder: "Reference: Invoice number" },
        { label: "Payment link", placeholder: "Payment link: https://pay.yourcompany.com" },
    ],
    PHP: [
        { label: "Bank", placeholder: "Bank: Example Bank PH" },
        { label: "Account name", placeholder: "Account name: Your Company Name" },
        { label: "Account number", placeholder: "Account number: 0000-0000-0000" },
        { label: "SWIFT", placeholder: "SWIFT: BOPIPHMM" },
        { label: "Reference", placeholder: "Reference: Invoice number" },
        { label: "Payment link", placeholder: "Payment link: https://pay.yourcompany.com" },
    ],
    TWD: [
        { label: "Bank", placeholder: "Bank: Example Bank TW" },
        { label: "Account name", placeholder: "Account name: Your Company Name" },
        { label: "Account number", placeholder: "Account number: 000000000000" },
        { label: "SWIFT", placeholder: "SWIFT: BKTWTWTP" },
        { label: "Reference", placeholder: "Reference: Invoice number" },
        { label: "Payment link", placeholder: "Payment link: https://pay.yourcompany.com" },
    ],
};

const formatCurrency = (value: number, currency: string) => {
    if (!Number.isFinite(value)) return "0";
    const symbol = currencySymbols[currency] ?? "";
    return `${symbol}${value.toFixed(2)}`;
};

const getTaxRateFromLabel = (label: string) => {
    const match = label.match(/\((\d+(?:\.\d+)?)%\)/);
    if (!match) return 0;
    return Number.parseFloat(match[1]) / 100;
};

const formatDate = (date: Date, format: string) => {
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = String(date.getFullYear());

    switch (format) {
        case "DD/MM/YYYY":
            return `${day}/${month}/${year}`;
        case "YYYY-MM-DD":
            return `${year}-${month}-${day}`;
        default:
            return `${month}/${day}/${year}`;
    }
};

export default function InvoiceToReplica() {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [filename, setFilename] = useState("invoice");
    const [rows, setRows] = useState<Row[]>(initialRows);
    const [currency, setCurrency] = useState("USD");
    const [taxEnabled, setTaxEnabled] = useState(false);
    const [taxLabel, setTaxLabel] = useState("Sales Tax (20%)");
    const [discountEnabled, setDiscountEnabled] = useState(false);
    const [discountLabel, setDiscountLabel] = useState("Discount (10%)");
    const [dateFormat, setDateFormat] = useState("DD/MM/YYYY");
    const [poEnabled, setPoEnabled] = useState(false);
    const [shadingEnabled, setShadingEnabled] = useState(false);
    const [shadingColor, setShadingColor] = useState("grey");
    const [tableBordersEnabled, setTableBordersEnabled] = useState(false);
    const [paperTextureEnabled, setPaperTextureEnabled] = useState(true);
    const [invoiceDate, setInvoiceDate] = useState("");
    const [billedTo, setBilledTo] = useState("");
    const [from, setFrom] = useState("");
    const [capacityReached, setCapacityReached] = useState(false);
    const [isExporting, setIsExporting] = useState(false);

    const suppressAutoDateRef = useRef(false);

    const invoiceSheetRef = useRef<HTMLDivElement | null>(null);
    const totalRowRef = useRef<HTMLTableRowElement | null>(null);
    const invoiceBottomRef = useRef<HTMLDivElement | null>(null);
    const billedToRef = useRef<HTMLTextAreaElement | null>(null);
    const fromRef = useRef<HTMLTextAreaElement | null>(null);
    const pendingPresetRef = useRef<PresetData | null>(null);
    const [presetApplyKey, setPresetApplyKey] = useState(0);

    const totals = useMemo(() => {
        const lineTotals = rows.map((row) => {
            const quantity = parseAmount(row.quantity);
            const price = parseAmount(row.price);
            return quantity * price;
        });
        const subtotal = lineTotals.reduce((sum, value) => sum + value, 0);
        const taxRate = taxEnabled ? getTaxRateFromLabel(taxLabel) : 0;
        const discountRate = discountEnabled ? getTaxRateFromLabel(discountLabel) : 0;
        const tax = subtotal * taxRate;
        const discount = subtotal * discountRate;
        const total = subtotal + tax - discount;
        return { lineTotals, subtotal, tax, discount, total };
    }, [rows, taxEnabled, taxLabel, discountEnabled, discountLabel]);

    const paymentFields = useMemo(
        () => paymentPresets[currency] ?? paymentPresets.USD,
        [currency]
    );

    const today = useMemo(() => formatDate(new Date(), dateFormat), [dateFormat]);
    const defaultDueDate = useMemo(() => {
        const date = new Date();
        date.setDate(date.getDate() + 14);
        return formatDate(date, dateFormat);
    }, [dateFormat]);

    useEffect(() => {
        if (suppressAutoDateRef.current) {
            suppressAutoDateRef.current = false;
            return;
        }
        setInvoiceDate(today);
    }, [today]);

    useLayoutEffect(() => {
        const sheet = invoiceSheetRef.current;
        const totalRow = totalRowRef.current;
        const bottom = invoiceBottomRef.current;

        if (!sheet || !totalRow || !bottom) return;

        const calculate = () => {
            const sheetRect = sheet.getBoundingClientRect();
            const totalRect = totalRow.getBoundingClientRect();
            const bottomRect = bottom.getBoundingClientRect();
            const sampleInput = sheet.querySelector<HTMLInputElement>(".invoice-input");
            let lineHeight = 16;
            if (sampleInput) {
                const styles = getComputedStyle(sampleInput);
                const parsedLineHeight = Number.parseFloat(styles.lineHeight);
                if (Number.isFinite(parsedLineHeight)) {
                    lineHeight = parsedLineHeight;
                } else {
                    const fontSize = Number.parseFloat(styles.fontSize);
                    lineHeight = Number.isFinite(fontSize) ? fontSize * 1.25 : 16;
                }
            }
            const totalBottom = totalRect.bottom - sheetRect.top;
            const bottomTop = bottomRect.top - sheetRect.top;
            const threshold = bottomTop - lineHeight * 4;
            setCapacityReached(totalBottom >= threshold);
        };

        calculate();
        const observer = new ResizeObserver(calculate);
        observer.observe(sheet);
        observer.observe(bottom);
        return () => observer.disconnect();
    }, [rows, taxEnabled, discountEnabled, poEnabled]);

    useEffect(() => {
        const applyPdfData = (payload: InvoicePdfPayload) => {
            if (!payload?.state) return;

            window.__PDF_READY__ = false;
            suppressAutoDateRef.current = true;

            setRows(payload.state.rows);
            setCurrency(payload.state.currency);
            setTaxEnabled(payload.state.taxEnabled);
            setTaxLabel(payload.state.taxLabel);
            setDiscountEnabled(payload.state.discountEnabled);
            setDiscountLabel(payload.state.discountLabel);
            setDateFormat(payload.state.dateFormat);
            setPoEnabled(payload.state.poEnabled);
            setShadingEnabled(payload.state.shadingEnabled);
            setShadingColor(payload.state.shadingColor);
            setPaperTextureEnabled(payload.state.paperTextureEnabled);
            setInvoiceDate(payload.state.invoiceDate);
            setBilledTo(payload.state.billedTo);
            setFrom(payload.state.from);

            requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                    Object.entries(payload.fields ?? {}).forEach(([key, value]) => {
                        const field = document.querySelector<HTMLInputElement | HTMLTextAreaElement>(
                            `[data-field="${key}"]`
                        );
                        if (field) {
                            field.value = value ?? "";
                        }
                    });

                    document
                        .querySelectorAll<HTMLTextAreaElement>(".invoice-description")
                        .forEach((area) => {
                            area.style.height = "auto";
                            area.style.height = `${area.scrollHeight}px`;
                        });

                    window.__PDF_READY__ = true;
                });
            });
        };

        window.__setInvoicePdfData__ = applyPdfData;
        return () => {
            delete window.__setInvoicePdfData__;
            delete window.__PDF_READY__;
        };
    }, []);

    const updateRow = (index: number, updates: Partial<Row>) => {
        setRows((prev) =>
            prev.map((row, rowIndex) =>
                rowIndex === index ? { ...row, ...updates } : row
            )
        );
    };

    const addRow = () => {
        if (capacityReached) return;
        setRows((prev) => [...prev, { description: "", quantity: "", price: "" }]);
    };

    const removeRow = () => {
        setRows((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
    };

    const downloadPDF = async () => {
        const sheet = invoiceSheetRef.current;
        if (!sheet) return;

        if (isExporting) return;
        setIsExporting(true);
        setIsModalOpen(false);
        const safeName = filename.trim() ? filename.trim() : "invoice";

        if (document.activeElement instanceof HTMLElement) {
            document.activeElement.blur();
        }

        const fields: Record<string, string> = {};
        sheet.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("[data-field]").forEach((field) => {
            const key = field.dataset.field;
            if (key) {
                fields[key] = field.value ?? "";
            }
        });

        const payload: InvoicePdfPayload = {
            state: {
                rows,
                currency,
                taxEnabled,
                taxLabel,
                discountEnabled,
                discountLabel,
                dateFormat,
                poEnabled,
                shadingEnabled,
                shadingColor,
                paperTextureEnabled,
                invoiceDate,
                billedTo,
                from,
            },
            fields,
        };

        try {
            const apiBase =
                process.env.NEXT_PUBLIC_SITE_URL ?? window.location.origin;
            const apiUrl = new URL("/api/pdf", apiBase).toString();
            const response = await fetch(apiUrl, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                credentials: "omit",
                mode: "cors",
                body: JSON.stringify({
                    data: payload,
                    filename: safeName,
                }),
            });

            if (!response.ok) {
                const message = await response.text();
                throw new Error(message || "Failed to generate PDF.");
            }

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = `${safeName}.pdf`;
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
        } catch (error) {
            console.error(error);
            alert("PDF export failed. Please try again.");
        } finally {
            setIsExporting(false);
        }
    };

    // Helper function to get payment field values from DOM
    const getPaymentFieldsValues = (): Record<string, string> => {
        const paymentFields: Record<string, string> = {};
        const fields = document.querySelectorAll<HTMLInputElement>('[data-field^="payment:"]');
        fields.forEach((field) => {
            const key = field.dataset.field || "";
            paymentFields[key] = field.value;
        });
        return paymentFields;
    };

    // Helper function to get notes value from DOM
    const getNotesValue = (): string => {
        const notesField = document.querySelector<HTMLTextAreaElement>('[data-field="notes"]');
        return notesField?.value || "";
    };

    const getInvoiceFieldValues = (): Record<string, string> => {
        const fieldKeys = ["invoiceNumber", "dueDate", "purchaseOrder"];
        const values: Record<string, string> = {};

        fieldKeys.forEach((key) => {
            const field = document.querySelector<HTMLInputElement>(`[data-field="${key}"]`);
            if (field) {
                values[key] = field.value;
            }
        });

        return values;
    };

    const getPresetSnapshot = () => {
        const billedToValue = billedToRef.current?.value ?? billedTo;
        const fromValue = fromRef.current?.value ?? from;
        const rowsSnapshot = rows.map((row) => ({
            description: row.description ?? "",
            quantity: row.quantity ?? "",
            price: row.price ?? "",
        }));

        return {
            currency,
            dateFormat,
            taxEnabled,
            taxLabel,
            discountEnabled,
            discountLabel,
            poEnabled,
            shadingEnabled,
            shadingColor,
            tableBordersEnabled,
            paperTextureEnabled,
            from: fromValue,
            billedTo: billedToValue,
            invoiceDate,
            rows: rowsSnapshot,
            paymentDetails: getPaymentFieldsValues(),
            notes: getNotesValue(),
            invoiceFields: getInvoiceFieldValues(),
        };
    };

    const applyPresetToDom = (preset: PresetData): boolean => {
        const paymentDetails = preset.paymentDetails ?? {};
        const notes = preset.notes ?? "";
        const invoiceFields = preset.invoiceFields ?? {};
        const currencyKey = preset.currency ?? "USD";
        const expectedFields = paymentPresets[currencyKey] ?? paymentPresets.USD;
        const expectedKeys = expectedFields.map((field) => `payment:${field.label}`);
        const requiresPurchaseOrderField = Boolean(preset.poEnabled);

        if (expectedKeys.length === 0) {
            return false;
        }

        const allFieldsReady = expectedKeys.every((key) =>
            document.querySelector(`[data-field="${key}"]`)
        );
        if (!allFieldsReady) {
            return false;
        }

        if (requiresPurchaseOrderField) {
            const poField = document.querySelector('[data-field="purchaseOrder"]');
            if (!poField) {
                return false;
            }
        }

        document
            .querySelectorAll<HTMLInputElement>('[data-field^="payment:"]')
            .forEach((field) => {
                field.value = "";
            });

        const notesField = document.querySelector<HTMLTextAreaElement>('[data-field="notes"]');
        if (notesField) {
            notesField.value = "";
        }

        Object.entries(paymentDetails).forEach(([key, value]) => {
            const field = document.querySelector<HTMLInputElement>(`[data-field="${key}"]`);
            if (field) {
                field.value = value ?? "";
            }
        });

        if (notesField) {
            notesField.value = notes;
        }

        Object.entries(invoiceFields).forEach(([key, value]) => {
            const field = document.querySelector<HTMLInputElement>(`[data-field="${key}"]`);
            if (field) {
                field.value = value ?? "";
            }
        });

        return true;
    };

    // Helper function to load a preset and apply it to the invoice
    const loadPreset = (preset: PresetData) => {
        // Update all state hooks
        suppressAutoDateRef.current = true;
        setCurrency(preset.currency ?? "USD");
        setDateFormat(preset.dateFormat ?? "YYYY-MM-DD");
        setTaxEnabled(Boolean(preset.taxEnabled));
        setTaxLabel(preset.taxLabel ?? "Sales Tax (20%)");
        setDiscountEnabled(Boolean(preset.discountEnabled));
        setDiscountLabel(preset.discountLabel ?? "Discount (10%)");
        setPoEnabled(Boolean(preset.poEnabled));
        setShadingEnabled(Boolean(preset.shadingEnabled));
        setShadingColor(preset.shadingColor ?? "grey");
        setTableBordersEnabled(preset.tableBordersEnabled ?? false);
        setPaperTextureEnabled(preset.paperTextureEnabled ?? true);
        setFrom(preset.from ?? "");
        setBilledTo(preset.billedTo ?? "");
        setInvoiceDate(preset.invoiceDate ?? today);
        setRows(preset.rows ?? initialRows);

        pendingPresetRef.current = preset;
        setPresetApplyKey((current) => current + 1);
    };

    useEffect(() => {
        if (!pendingPresetRef.current) return;
        const preset = pendingPresetRef.current;
        let attempts = 0;

        const tryApply = () => {
            attempts += 1;
            const applied = applyPresetToDom(preset);
            if (!applied && attempts < 6) {
                requestAnimationFrame(tryApply);
                return;
            }
            pendingPresetRef.current = null;
        };

        requestAnimationFrame(() => {
            requestAnimationFrame(tryApply);
        });
    }, [presetApplyKey]);

    const clearInvoiceContents = () => {
        setRows(initialRows);
        setBilledTo("");
        setFrom("");
        setInvoiceDate(today);

        requestAnimationFrame(() => {
            const clearField = (selector: string) => {
                const field = document.querySelector<HTMLInputElement | HTMLTextAreaElement>(
                    selector
                );
                if (field) {
                    field.value = "";
                }
            };

            clearField('[data-field="invoiceNumber"]');
            clearField('[data-field="dueDate"]');
            clearField('[data-field="purchaseOrder"]');

            document
                .querySelectorAll<HTMLInputElement>('[data-field^="payment:"]')
                .forEach((field) => {
                    field.value = "";
                });

            clearField('[data-field="notes"]');

            document.querySelectorAll<HTMLTextAreaElement>(".invoice-description").forEach((area) => {
                area.style.height = "auto";
            });
        });
    };

    return (
        <div className="invoice-root min-h-screen">
            {isModalOpen ? (
                <div className="print-hidden fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4">
                    <div className="relative w-full max-w-[480px] overflow-hidden rounded-[3px] border border-[var(--ova-border)] bg-[var(--ova-panel)] shadow-[0_18px_40px_rgba(0,0,0,0.5)]">
                        <div className="border-b border-[var(--ova-border)] bg-black/80 px-6 py-4 text-center text-[11px] uppercase tracking-[0.2em] text-[var(--ova-text)]">
                            Download Invoice
                            <button
                                type="button"
                                aria-label="Close"
                                className="absolute right-4 top-4 h-7 w-7 rounded-full border border-white/20 text-white transition-all duration-200 hover:scale-110 hover:bg-white/20 hover:shadow-lg"
                                onClick={() => setIsModalOpen(false)}
                            >
                                ×
                            </button>
                        </div>
                        <div className="px-6 py-6">
                            <label className="block text-sm text-[var(--ova-text-muted)] mb-2">
                                File Name
                            </label>
                            <input
                                type="text"
                                value={filename}
                                onChange={(e) => setFilename(e.target.value)}
                                className="w-full rounded-[3px] border border-[var(--ova-border)] bg-[#0a0a0a] px-4 py-2.5 text-[var(--ova-text)] outline-none transition-all focus:border-[var(--ova-text-subtle)] focus:ring-1 focus:ring-[var(--ova-text-subtle)]"
                                placeholder="invoice"
                            />
                            <p className="mt-1.5 text-xs text-[var(--ova-text-subtle)]">
                                File will be saved as {filename}.pdf
                            </p>
                        </div>
                        <div className="border-t border-[var(--ova-border)] px-6 py-4 flex justify-end gap-3">
                            <button
                                type="button"
                                className="rounded-[3px] border border-[var(--ova-border)] bg-transparent px-4 py-2 text-[11px] uppercase tracking-[0.2em] text-[var(--ova-text)] transition-all duration-200 hover:bg-[#252525]"
                                onClick={() => setIsModalOpen(false)}
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                className={`rounded-[3px] border border-[var(--ova-text)] bg-[var(--ova-text)] px-4 py-2 text-[11px] uppercase tracking-[0.2em] text-black transition-all duration-200 ${
                                    isExporting ? "opacity-70 cursor-wait" : "hover:scale-105 hover:shadow-lg"
                                }`}
                                onClick={downloadPDF}
                                disabled={isExporting}
                                aria-busy={isExporting}
                            >
                                {isExporting ? "Generating PDF…" : "Download PDF"}
                            </button>
                        </div>
                    </div>
                </div>
            ) : null}

            {isExporting ? (
                <div className="print-hidden fixed inset-0 z-[60] flex items-center justify-center bg-black/70">
                    <div className="flex flex-col items-center gap-4 rounded-[3px] border border-[var(--ova-border)] bg-[var(--ova-panel)] px-6 py-5 shadow-[0_18px_40px_rgba(0,0,0,0.5)]">
                        <div className="h-10 w-10 animate-spin rounded-full border-2 border-[var(--ova-border)] border-t-[var(--ova-text)]" />
                        <div className="text-xs uppercase tracking-[0.2em] text-[var(--ova-text-subtle)]">
                            Generating PDF
                        </div>
                    </div>
                </div>
            ) : null}

            <div className="relative z-10">
                <header className="print-hidden sticky top-0 z-20 border border-[var(--ova-border)] bg-black/80 backdrop-blur">
                    <div className="mx-auto flex max-w-[820px] flex-wrap items-center justify-between gap-4 px-5 py-3">
                        <div className="flex items-center gap-3">
                            <Image src="/icon.svg" alt="Invoice" width={32} height={32} />
                            <div>
                                <a
                                    href="https://akirasogo.com"
                                    target="_blank"
                                    rel="noreferrer"
                                    className="text-[11px] uppercase tracking-[0.2em] text-[var(--ova-text-subtle)] transition-colors hover:text-[var(--ova-text)]"
                                >
                                    Akira Sogo
                                </a>
                                <p className="text-base font-semibold text-[var(--ova-text)]">
                                    Invoice
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="rounded-[3px] border border-white/20 bg-white px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.3em] text-black shadow-lg">
                                Free unlimited invoices
                            </div>
                        </div>
                    </div>
                </header>

                <main className="mx-auto max-w-[820px] px-5 pb-20 pt-10">
                    <div className="print-hidden mb-6 relative group">
                        <div className="rounded-[3px] border border-[var(--ova-border)] bg-black/80 backdrop-blur-sm px-4 py-3 cursor-help shadow-lg">
                            <div className="flex items-center gap-3">
                                <div className="text-[var(--ova-text)] text-lg flex-shrink-0">🔒</div>
                                <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--ova-text)]">
                                    Your invoices are 100% private, all data is stored on your device
                                </div>
                            </div>
                        </div>
                        <div className="absolute left-0 top-full mt-2 w-full rounded-[3px] border border-[var(--ova-border)] bg-[#0a0a0a] p-6 shadow-[0_8px_24px_rgba(0,0,0,0.6)] opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-opacity duration-200 z-50">
                            <div className="absolute -top-1.5 left-8 w-3 h-3 rotate-45 bg-[#0a0a0a] border-l border-t border-[var(--ova-border)]" />
                            <div className="relative">
                                <p className="text-base leading-relaxed text-[var(--ova-text)]">
                                    Everything you create stays on your device. We never see, store, or access any of your information. Your invoices are completely private.
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="print-hidden mb-6 grid gap-4 lg:grid-cols-2">
                        <PresetManager
                            className="h-full"
                            getPresetSnapshot={getPresetSnapshot}
                            onLoadPreset={loadPreset}
                            onClearContents={clearInvoiceContents}
                        />
                        <div className="rounded-[3px] border-2 border-[var(--ova-text-subtle)] bg-gradient-to-b from-black/90 to-black/80 backdrop-blur-sm shadow-xl">
                            {/* Format Section */}
                            <div className="border-b border-[var(--ova-border)]/50 px-5 py-3">
                                <h3 className="mb-3 text-[10px] font-semibold uppercase tracking-[0.25em] text-[var(--ova-text-muted)]">
                                    Format
                                </h3>
                                <div className="flex flex-wrap items-center gap-4">
                                    <div className="flex items-center gap-2">
                                        <label className="text-[11px] uppercase tracking-[0.2em] text-[var(--ova-text-subtle)]">
                                            Currency
                                        </label>
                                        <select
                                            className="rounded-[3px] border border-[var(--ova-border)] bg-[#0a0a0a] px-3 py-1.5 text-[11px] uppercase tracking-[0.2em] text-[var(--ova-text)] transition-all hover:border-[var(--ova-text-subtle)] focus:outline-none focus:ring-1 focus:ring-[var(--ova-text-subtle)]"
                                            value={currency}
                                            onChange={(event) => setCurrency(event.target.value)}
                                        >
                                            <option value="USD">USD ($)</option>
                                            <option value="EUR">EUR (€)</option>
                                            <option value="GBP">GBP (£)</option>
                                            <option value="JPY">JPY (¥)</option>
                                            <option value="AUD">AUD ($)</option>
                                            <option value="CAD">CAD ($)</option>
                                            <option value="CHF">CHF (CHF)</option>
                                            <option value="CNY">CNY (¥)</option>
                                            <option value="HKD">HKD ($)</option>
                                            <option value="SGD">SGD ($)</option>
                                            <option value="NZD">NZD ($)</option>
                                            <option value="SEK">SEK (kr)</option>
                                            <option value="NOK">NOK (kr)</option>
                                            <option value="DKK">DKK (kr)</option>
                                            <option value="INR">INR (₹)</option>
                                            <option value="KRW">KRW (₩)</option>
                                            <option value="BRL">BRL (R$)</option>
                                            <option value="MXN">MXN ($)</option>
                                            <option value="ZAR">ZAR (R)</option>
                                            <option value="AED">AED (د.إ)</option>
                                            <option value="SAR">SAR (﷼)</option>
                                            <option value="TRY">TRY (₺)</option>
                                            <option value="PLN">PLN (zł)</option>
                                            <option value="CZK">CZK (Kč)</option>
                                            <option value="HUF">HUF (Ft)</option>
                                            <option value="RON">RON (lei)</option>
                                            <option value="THB">THB (฿)</option>
                                            <option value="IDR">IDR (Rp)</option>
                                            <option value="MYR">MYR (RM)</option>
                                            <option value="PHP">PHP (₱)</option>
                                            <option value="TWD">TWD (NT$)</option>
                                        </select>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <label className="text-[11px] uppercase tracking-[0.2em] text-[var(--ova-text-subtle)]">
                                            Date Format
                                        </label>
                                        <select
                                            className="rounded-[3px] border border-[var(--ova-border)] bg-[#0a0a0a] px-3 py-1.5 text-[11px] uppercase tracking-[0.2em] text-[var(--ova-text)] transition-all hover:border-[var(--ova-text-subtle)] focus:outline-none focus:ring-1 focus:ring-[var(--ova-text-subtle)]"
                                            value={dateFormat}
                                            onChange={(event) => setDateFormat(event.target.value)}
                                        >
                                            <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                                            <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                                            <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                                        </select>
                                    </div>
                                </div>
                            </div>

                        {/* Options Section */}
                        <div className="border-b border-[var(--ova-border)]/50 px-5 py-3">
                            <h3 className="mb-3 text-[10px] font-semibold uppercase tracking-[0.25em] text-[var(--ova-text-muted)]">
                                Options
                            </h3>
                            <div className="flex flex-wrap items-center gap-2">
                                <button
                                    type="button"
                                    className={`rounded-[3px] border px-3 py-1.5 text-[11px] uppercase tracking-[0.2em] transition-all duration-200 ${
                                        taxEnabled
                                            ? 'border-[var(--ova-text)] bg-[var(--ova-text)] text-black'
                                            : 'border-[var(--ova-border)] bg-transparent text-[var(--ova-text)] hover:border-[var(--ova-text-subtle)]'
                                    }`}
                                    aria-pressed={taxEnabled}
                                    onClick={() => setTaxEnabled((prev) => !prev)}
                                >
                                    Tax
                                </button>
                                <button
                                    type="button"
                                    className={`rounded-[3px] border px-3 py-1.5 text-[11px] uppercase tracking-[0.2em] transition-all duration-200 ${
                                        discountEnabled
                                            ? 'border-[var(--ova-text)] bg-[var(--ova-text)] text-black'
                                            : 'border-[var(--ova-border)] bg-transparent text-[var(--ova-text)] hover:border-[var(--ova-text-subtle)]'
                                    }`}
                                    aria-pressed={discountEnabled}
                                    onClick={() => setDiscountEnabled((prev) => !prev)}
                                >
                                    Discount
                                </button>
                                <button
                                    type="button"
                                    className={`rounded-[3px] border px-3 py-1.5 text-[11px] uppercase tracking-[0.2em] transition-all duration-200 ${
                                        poEnabled
                                            ? 'border-[var(--ova-text)] bg-[var(--ova-text)] text-black'
                                            : 'border-[var(--ova-border)] bg-transparent text-[var(--ova-text)] hover:border-[var(--ova-text-subtle)]'
                                    }`}
                                    aria-pressed={poEnabled}
                                    onClick={() => setPoEnabled((prev) => !prev)}
                                >
                                    Purchase Order
                                </button>
                            </div>
                        </div>

                        {/* Table Styling Section */}
                        <div className="border-b border-[var(--ova-border)]/50 px-5 py-3">
                            <h3 className="mb-3 text-[10px] font-semibold uppercase tracking-[0.25em] text-[var(--ova-text-muted)]">
                                Table Styling
                            </h3>
                            <div className="flex flex-wrap items-center gap-3">
                                <button
                                    type="button"
                                    className={`rounded-[3px] border px-3 py-1.5 text-[11px] uppercase tracking-[0.2em] transition-all duration-200 ${
                                        paperTextureEnabled
                                            ? 'border-[var(--ova-text)] bg-[var(--ova-text)] text-black'
                                            : 'border-[var(--ova-border)] bg-transparent text-[var(--ova-text)] hover:border-[var(--ova-text-subtle)]'
                                    }`}
                                    aria-pressed={paperTextureEnabled}
                                    onClick={() => setPaperTextureEnabled((prev) => !prev)}
                                >
                                    Paper Texture
                                </button>
                                <button
                                    type="button"
                                    className={`rounded-[3px] border px-3 py-1.5 text-[11px] uppercase tracking-[0.2em] transition-all duration-200 ${
                                        tableBordersEnabled
                                            ? 'border-[var(--ova-text)] bg-[var(--ova-text)] text-black'
                                            : 'border-[var(--ova-border)] bg-transparent text-[var(--ova-text)] hover:border-[var(--ova-text-subtle)]'
                                    }`}
                                    aria-pressed={tableBordersEnabled}
                                    onClick={() => setTableBordersEnabled((prev) => !prev)}
                                >
                                    Table Borders
                                </button>
                                <button
                                    type="button"
                                    className={`rounded-[3px] border px-3 py-1.5 text-[11px] uppercase tracking-[0.2em] transition-all duration-200 ${
                                        shadingEnabled
                                            ? 'border-[var(--ova-text)] bg-[var(--ova-text)] text-black'
                                            : 'border-[var(--ova-border)] bg-transparent text-[var(--ova-text)] hover:border-[var(--ova-text-subtle)]'
                                    }`}
                                    aria-pressed={shadingEnabled}
                                    onClick={() => setShadingEnabled((prev) => !prev)}
                                >
                                    Row Shading
                                </button>
                                {shadingEnabled && (
                                    <div className="flex items-center gap-2">
                                        <span className="text-[11px] uppercase tracking-[0.2em] text-[var(--ova-text-subtle)]">
                                            Color
                                        </span>
                                        <select
                                            className="rounded-[3px] border border-[var(--ova-border)] bg-[#0a0a0a] px-3 py-1.5 text-[11px] uppercase tracking-[0.2em] text-[var(--ova-text)] transition-all hover:border-[var(--ova-text-subtle)] focus:outline-none focus:ring-1 focus:ring-[var(--ova-text-subtle)]"
                                            value={shadingColor}
                                            onChange={(event) => setShadingColor(event.target.value)}
                                        >
                                            <option value="grey">Grey</option>
                                            <option value="blue">Blue</option>
                                            <option value="lightblue">Light Blue</option>
                                            <option value="green">Green</option>
                                            <option value="lightgreen">Light Green</option>
                                            <option value="yellow">Yellow</option>
                                            <option value="orange">Orange</option>
                                            <option value="red">Red</option>
                                            <option value="pink">Pink</option>
                                            <option value="purple">Purple</option>
                                            <option value="indigo">Indigo</option>
                                            <option value="teal">Teal</option>
                                            <option value="cyan">Cyan</option>
                                            <option value="brown">Brown</option>
                                            <option value="slate">Slate</option>
                                        </select>
                                    </div>
                                )}
                            </div>
                        </div>

                            {/* Table Rows Section */}
                            <div className="px-5 py-3">
                                <h3 className="mb-3 text-[10px] font-semibold uppercase tracking-[0.25em] text-[var(--ova-text-muted)]">
                                    Table Rows
                                </h3>
                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        className={`rounded-[3px] border border-[var(--ova-border)] px-4 py-1.5 text-[11px] uppercase tracking-[0.2em] transition-all duration-200 ${
                                            capacityReached
                                                ? 'opacity-40 cursor-not-allowed text-[var(--ova-text-subtle)]'
                                                : 'bg-[#0a0a0a] text-[var(--ova-text)] hover:border-[var(--ova-text-subtle)] hover:bg-[#141414]'
                                        }`}
                                        onClick={addRow}
                                        disabled={capacityReached}
                                    >
                                        + Add Row
                                    </button>
                                    <button
                                        type="button"
                                        className="rounded-[3px] border border-[var(--ova-border)] bg-[#0a0a0a] px-4 py-1.5 text-[11px] uppercase tracking-[0.2em] text-[var(--ova-text)] transition-all duration-200 hover:border-[var(--ova-text-subtle)] hover:bg-[#141414]"
                                        onClick={removeRow}
                                    >
                                        − Delete Row
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                    <section className="w-full">
                        <div
                            ref={invoiceSheetRef}
                            className={`invoice-sheet ${paperTextureEnabled ? "paper-texture" : ""}`}
                        >
                            <div className="invoice-content">
                            <div className="invoice-top-block">
                                <div className="space-y-4">
                                    <h1 className="text-2xl font-semibold text-black">INVOICE</h1>
                                    <div className="grid gap-4 text-left sm:grid-cols-3">
                                        <div>
                                            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-black">
                                                Invoice Number
                                            </p>
                                            <input
                                                className="invoice-input mt-1 text-left"
                                                defaultValue=""
                                                data-field="invoiceNumber"
                                            />
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-black">
                                                Date of Issue
                                            </p>
                                            <input
                                                className="invoice-input mt-1 text-left"
                                                value={invoiceDate}
                                                onChange={(event) => setInvoiceDate(event.target.value)}
                                            />
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-black">
                                                Due By Date
                                            </p>
                                            <input
                                                className="invoice-input mt-1 text-left"
                                                defaultValue=""
                                                data-field="dueDate"
                                            />
                                        </div>
                                    </div>
                                    <div className="grid gap-4 text-left sm:grid-cols-3">
                                        <div>
                                            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-black">
                                                Billed To
                                            </p>
                                            <textarea
                                                ref={billedToRef}
                                                className="invoice-address-field mt-1"
                                                rows={7}
                                                value={billedTo}
                                                onInput={(e) => {
                                                    const textarea = e.currentTarget;
                                                    if (textarea.scrollHeight > textarea.clientHeight) {
                                                        // Content overflows, revert to previous value
                                                        e.currentTarget.value = billedTo;
                                                    } else {
                                                        setBilledTo(e.currentTarget.value);
                                                    }
                                                }}
                                                onKeyDown={(e) => {
                                                    if (e.key === 'Enter') {
                                                        const lines = billedTo.split('\n');
                                                        if (lines.length >= 7) {
                                                            e.preventDefault();
                                                        }
                                                    }
                                                }}
                                                onPaste={(e) => {
                                                    e.preventDefault();
                                                    const pastedText = e.clipboardData.getData('text');
                                                    const textarea = e.currentTarget;
                                                    const start = textarea.selectionStart;
                                                    const end = textarea.selectionEnd;
                                                    const newValue = billedTo.substring(0, start) + pastedText + billedTo.substring(end);

                                                    // Test if pasted content fits
                                                    textarea.value = newValue;
                                                    if (textarea.scrollHeight > textarea.clientHeight) {
                                                        // Doesn't fit, revert
                                                        textarea.value = billedTo;
                                                    } else {
                                                        setBilledTo(newValue);
                                                    }
                                                }}
                                                placeholder="Client name and address"
                                            />
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-black">
                                                From
                                            </p>
                                            <textarea
                                                ref={fromRef}
                                                className="invoice-address-field mt-1"
                                                rows={7}
                                                value={from}
                                                onInput={(e) => {
                                                    const textarea = e.currentTarget;
                                                    if (textarea.scrollHeight > textarea.clientHeight) {
                                                        // Content overflows, revert to previous value
                                                        e.currentTarget.value = from;
                                                    } else {
                                                        setFrom(e.currentTarget.value);
                                                    }
                                                }}
                                                onKeyDown={(e) => {
                                                    if (e.key === 'Enter') {
                                                        const lines = from.split('\n');
                                                        if (lines.length >= 7) {
                                                            e.preventDefault();
                                                        }
                                                    }
                                                }}
                                                onPaste={(e) => {
                                                    e.preventDefault();
                                                    const pastedText = e.clipboardData.getData('text');
                                                    const textarea = e.currentTarget;
                                                    const start = textarea.selectionStart;
                                                    const end = textarea.selectionEnd;
                                                    const newValue = from.substring(0, start) + pastedText + from.substring(end);

                                                    // Test if pasted content fits
                                                    textarea.value = newValue;
                                                    if (textarea.scrollHeight > textarea.clientHeight) {
                                                        // Doesn't fit, revert
                                                        textarea.value = from;
                                                    } else {
                                                        setFrom(newValue);
                                                    }
                                                }}
                                                placeholder="Your name and address"
                                            />
                                        </div>
                                        {poEnabled ? (
                                            <div>
                                                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-black">
                                                    Purchase Order
                                                </p>
                                                <input
                                                    className="invoice-input mt-1 text-left"
                                                    defaultValue=""
                                                    data-field="purchaseOrder"
                                                />
                                            </div>
                                        ) : (
                                            <div />
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="invoice-table-wrap overflow-hidden">
                                <table
                                    className={`invoice-table ${
                                        shadingEnabled ? `shading-${shadingColor}` : 'shading-none'
                                    } ${tableBordersEnabled ? 'with-borders' : ''}`}
                                >
                                    <colgroup>
                                        <col className="w-[6%]" />
                                        <col className="w-[52%]" />
                                        <col className="w-[12%]" />
                                        <col className="w-[14%]" />
                                        <col className="w-[16%]" />
                                    </colgroup>
                                    <thead>
                                        <tr>
                                            <th>#</th>
                                            <th>Item Description</th>
                                            <th>Quantity</th>
                                            <th>Unit price ({currencySymbols[currency] ?? ""})</th>
                                            <th>Total ({currencySymbols[currency] ?? ""})</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {rows.map((row, index) => (
                                            <tr key={index}>
                                                <td className="invoice-readonly">{index + 1}</td>
                                                <td>
                                                    <textarea
                                                        className="invoice-description"
                                                            value={row.description}
                                                            rows={1}
                                                            placeholder="Item description"
                                                            onChange={(event) => {
                                                                const nextValue = event.target.value;
                                                                const currentValue = row.description;
                                                                const isShrinking =
                                                                    nextValue.length <= currentValue.length;
                                                                if (
                                                                    !isShrinking &&
                                                                    capacityReached &&
                                                                    event.currentTarget.scrollHeight >
                                                                        event.currentTarget.clientHeight + 1
                                                                ) {
                                                                    return;
                                                                }
                                                                updateRow(index, {
                                                                    description: nextValue,
                                                                });
                                                            }}
                                                            onInput={(event) => {
                                                                const target = event.currentTarget;
                                                                const currentHeight = target.clientHeight;
                                                                target.style.height = "auto";
                                                                const nextHeight = target.scrollHeight;
                                                                target.style.height = `${
                                                                    capacityReached && nextHeight > currentHeight
                                                                        ? currentHeight
                                                                        : nextHeight
                                                                }px`;
                                                            }}
                                                        />
                                                </td>
                                                <td>
                                                    <input
                                                        className="invoice-input"
                                                        value={row.quantity}
                                                        placeholder="Qty"
                                                        onChange={(event) =>
                                                            updateRow(index, {
                                                                quantity: event.target.value,
                                                            })
                                                        }
                                                    />
                                                </td>
                                                <td>
                                                    <input
                                                        className="invoice-input"
                                                        value={row.price}
                                                        placeholder="Price"
                                                        onChange={(event) =>
                                                            updateRow(index, {
                                                                price: event.target.value,
                                                            })
                                                        }
                                                    />
                                                </td>
                                                <td className="invoice-readonly text-left">
                                                    {formatCurrency(totals.lineTotals[index] ?? 0, currency)}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                    <tfoot>
                                        <tr>
                                            <th colSpan={4}>
                                                <input
                                                    className="invoice-input font-semibold"
                                                    defaultValue="Subtotal"
                                                    data-field="labelSubtotal"
                                                />
                                            </th>
                                            <th className="invoice-readonly text-left">
                                                {formatCurrency(totals.subtotal, currency)}
                                            </th>
                                        </tr>
                                        {taxEnabled ? (
                                            <tr>
                                                <th colSpan={4}>
                                                    <input
                                                        className="invoice-input font-semibold"
                                                        value={taxLabel}
                                                        onChange={(event) => setTaxLabel(event.target.value)}
                                                    />
                                                </th>
                                                <th className="invoice-readonly text-left">
                                                    {formatCurrency(totals.tax, currency)}
                                                </th>
                                            </tr>
                                        ) : null}
                                        {discountEnabled ? (
                                            <tr>
                                                <th colSpan={4}>
                                                    <input
                                                        className="invoice-input font-semibold"
                                                        value={discountLabel}
                                                        onChange={(event) => setDiscountLabel(event.target.value)}
                                                    />
                                                </th>
                                                <th className="invoice-readonly text-left">
                                                    {formatCurrency(totals.discount, currency)}
                                                </th>
                                            </tr>
                                        ) : null}
                                        <tr className="invoice-total-row" ref={totalRowRef}>
                                            <th colSpan={4}>
                                                <input
                                                    className="invoice-input font-semibold"
                                                    defaultValue="Total"
                                                    data-field="labelTotal"
                                                />
                                            </th>
                                            <th className="invoice-readonly text-left">
                                                {formatCurrency(totals.total, currency)}
                                            </th>
                                        </tr>
                                    </tfoot>
                                    </table>
                                </div>

                            <div ref={invoiceBottomRef} className="invoice-bottom grid gap-4 md:grid-cols-2">
                                <div>
                                    <h3 className="text-sm font-semibold uppercase tracking-wide text-[#363B4D]">
                                        Payment details
                                    </h3>
                                    <div className="mt-2 space-y-1.5">
                                        {paymentFields.map((field) => (
                                            <input
                                                key={field.label}
                                                className="invoice-input"
                                                defaultValue=""
                                                placeholder={field.placeholder}
                                                aria-label={field.label}
                                                data-field={`payment:${field.label}`}
                                            />
                                        ))}
                                    </div>
                                </div>
                                <div>
                                    <h3 className="text-sm font-semibold uppercase tracking-wide text-[#363B4D]">
                                        Notes
                                    </h3>
                                    <textarea
                                        className="invoice-notes mt-2"
                                        placeholder="Payment terms:"
                                        rows={4}
                                        data-field="notes"
                                    />
                                </div>
                            </div>
                            </div>
                        </div>
                    </section>
                </main>

                <button
                    type="button"
                    className="print-hidden group fixed bottom-6 left-1/2 -translate-x-1/2 rounded-full px-10 py-4 text-[15px] font-bold uppercase tracking-[0.2em] text-[var(--ova-text)] shadow-[0_16px_48px_rgba(0,0,0,0.6)] transition-all duration-300 hover:scale-110 hover:shadow-[0_20px_60px_rgba(0,0,0,0.8)]"
                    style={{
                        background: 'linear-gradient(135deg, #1a1a1a 0%, #2a2a2a 100%)',
                        position: 'fixed',
                        zIndex: 9999,
                    }}
                    onClick={() => setIsModalOpen(true)}
                >
                    <span className="relative z-10">Download PDF</span>
                    <span
                        className="absolute inset-0 rounded-full gold-shimmer-border"
                        style={{
                            padding: '3px',
                            WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                            WebkitMaskComposite: 'xor',
                            maskComposite: 'exclude',
                        }}
                    />
                    <style jsx>{`
                        @keyframes goldShimmer {
                            0% {
                                background-position: 0% 50%;
                            }
                            50% {
                                background-position: 100% 50%;
                            }
                            100% {
                                background-position: 0% 50%;
                            }
                        }
                        .gold-shimmer-border {
                            background: linear-gradient(
                                90deg,
                                #666666 0%,
                                #888888 10%,
                                #aaaaaa 20%,
                                #cccccc 30%,
                                #eeeeee 40%,
                                #ffffff 50%,
                                #eeeeee 60%,
                                #cccccc 70%,
                                #aaaaaa 80%,
                                #888888 90%,
                                #666666 100%
                            );
                            background-size: 200% 100%;
                            animation: goldShimmer 5s linear infinite;
                        }
                    `}</style>
                </button>
            </div>
        </div>
    );
}
