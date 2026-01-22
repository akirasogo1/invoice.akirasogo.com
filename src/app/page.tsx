"use client";

import type { CSSProperties } from "react";
import React, { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import Image from "next/image";

type Build = {
    title: string;
    href: string;
    detail: string;
};

const themeVars = {
    "--bg": "#0a0b0c",
    "--bg-alt": "#0a0b0c",
    "--ink": "#f8fafc",
    "--muted": "#a3a3a3",
    "--muted-strong": "#8b949e",
    "--stroke": "#1f1f1f",
    "--panel": "rgba(17,17,17,0.6)",
    "--panel-strong": "rgba(20,20,20,0.85)",
} as CSSProperties;

const builds: Build[] = [
    {
        title: "Sheet Scheduler",
        href: "https://sheetscheduler.com",
        detail: "Scheduling across social platforms from Google Sheets.",
    },
    {
        title: "Open Voice Agent",
        href: "https://openvoiceagent.com",
        detail: "Custom AI voice agents for webapps and phone.",
    },
];

const formatUrl = (href: string) => {
    try {
        return new URL(href).host.replace(/^www\./, "");
    } catch {
        return href;
    }
};

export default function VectorPage() {
    const [isImageOpen, setIsImageOpen] = useState(false);

    return (
        <div
            className="min-h-screen bg-[var(--bg)] text-[var(--ink)] selection:bg-[var(--ink)] selection:text-[var(--bg)]"
            style={themeVars}
        >
            {isImageOpen ? (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-6"
                    role="dialog"
                    aria-modal="true"
                    aria-label="Profile image"
                    onClick={() => setIsImageOpen(false)}
                >
                    <button
                        type="button"
                        className="relative aspect-square w-full max-w-[520px] overflow-hidden rounded-full border border-[var(--stroke)] bg-[var(--panel)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ink)]"
                        onClick={(event: React.MouseEvent<HTMLButtonElement>) =>
                            event.stopPropagation()
                        }
                    >
                        <Image
                            src="/profile.jpg"
                            alt="Akira Sogo"
                            fill
                            sizes="(max-width: 640px) 90vw, 520px"
                            className="object-cover object-top"
                            priority
                        />
                    </button>
                </div>
            ) : null}
            <main className="mx-auto flex min-h-screen max-w-2xl flex-col gap-12 px-6 py-16">
                <header className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <button
                            type="button"
                            onClick={() => setIsImageOpen(true)}
                            className="h-12 w-12 overflow-hidden rounded-full border border-[var(--stroke)] bg-[var(--panel)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ink)]"
                            aria-label="Open profile image"
                        >
                            <Image
                                src="/profile.jpg"
                                alt="Akira Sogo"
                                width={48}
                                height={48}
                                className="h-full w-full object-cover object-top"
                                priority
                            />
                        </button>
                        <div className="flex flex-col text-[11px] font-mono uppercase tracking-[0.32em] text-[var(--muted)]">
                            <div className="flex items-center gap-2">
                                <span className="font-bold text-[var(--ink)]">Akira Sogo</span>
                                <a
                                    href="#"
                                    aria-label="Akira Sogo on X"
                                    className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-[var(--stroke)] text-[var(--muted)] transition hover:border-[var(--ink)] hover:text-[var(--ink)]"
                                >
                                    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" aria-hidden="true">
                                        <path
                                            fill="currentColor"
                                            d="M18.244 2H21l-6.61 7.548L22 22h-6.534l-4.91-7.246L4.37 22H1.6l7.08-8.086L2 2h6.69l4.44 6.56L18.244 2zm-1.147 18h1.808L7.02 4H5.09l12.007 16z"
                                        />
                                    </svg>
                                </a>
                            </div>
                            <span>Developer</span>
                            <span>London · Osaka</span>
                        </div>
                    </div>
                    <a
                        href="mailto:akira@akirasogo.com?subject=Contract%20Work"
                        className="inline-flex items-center gap-2 rounded-full border border-[var(--stroke)] bg-[var(--panel)] px-3 py-2 text-[10px] font-mono uppercase tracking-[0.28em] text-[var(--muted)] transition hover:border-[var(--ink)] hover:text-[var(--ink)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ink)]"
                    >
                        Available for contract work
                    </a>
                </header>

                <section className="flex flex-col gap-6">
                    <h1 className="font-space text-[clamp(2.4rem,6vw,4.2rem)] leading-[0.98] tracking-[-0.03em] text-[var(--ink)]">
                        Solve &amp; automate a solution to a business bottleneck{" "}
                        <span className="font-space font-bold italic text-white">
                            as-soon-as-possible
                        </span>
                        .
                    </h1>
                    <div className="flex flex-wrap items-center gap-3">
                        <a
                            href="mailto:akira@akirasogo.com?subject=Custom%20Build"
                            className="inline-flex items-center gap-2 rounded-full bg-[var(--ink)] px-5 py-2.5 text-xs font-mono uppercase tracking-[0.25em] text-[var(--bg)] transition hover:-translate-y-0.5 hover:shadow-[0_16px_30px_-18px_rgba(0,0,0,0.4)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ink)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg)]"
                        >
                            Book custom work
                            <ArrowUpRight size={14} />
                        </a>
                    </div>
                </section>

                <section id="builds" className="flex flex-col gap-4">
                    <p className="font-mono text-[11px] uppercase tracking-[0.32em] text-[var(--muted)]">
                        Shipped Jan 2026
                    </p>
                    <div className="flex flex-col gap-4">
                        {builds.map((build) => (
                            <a
                                key={build.title}
                                href={build.href}
                                target="_blank"
                                rel="noreferrer"
                                className="flex items-center justify-between gap-6 border-b border-[var(--stroke)] pb-4 text-[var(--ink)] transition hover:text-[var(--ink)]"
                            >
                                <div>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h2 className="font-space text-xl">{build.title}</h2>
                                        <span className="rounded-full border border-[var(--stroke)] px-2 py-1 text-[9px] font-mono uppercase tracking-[0.2em] text-[var(--muted)]">
                                            {formatUrl(build.href)}
                                        </span>
                                    </div>
                                    <p className="mt-2 text-sm text-[var(--muted)]">
                                        {build.detail}
                                    </p>
                                </div>
                                <ArrowUpRight size={18} className="text-[var(--muted)]" />
                            </a>
                        ))}
                    </div>
                </section>

                <section className="mt-2">
                    <a
                        href="mailto:akira@akirasogo.com?subject=Custom%20Build"
                        className="block w-full rounded-full border border-white/20 bg-transparent px-6 py-3 text-center text-sm font-mono uppercase tracking-[0.28em] text-white transition hover:border-white/40 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
                    >
                        Request a custom-build
                    </a>
                </section>
            </main>
        </div>
    );
}
