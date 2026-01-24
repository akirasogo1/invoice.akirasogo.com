import Link from 'next/link';

export default function SignInDisabled() {
  return (
    <div className="invoice-root min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-[480px] rounded-[3px] border border-[var(--ova-border)] bg-[var(--ova-panel)] px-6 py-8 text-center shadow-[0_18px_40px_rgba(0,0,0,0.5)]">
        <h1 className="text-lg font-semibold text-[var(--ova-text)]">Sign-in disabled</h1>
        <p className="mt-3 text-xs uppercase tracking-[0.2em] text-[var(--ova-text-subtle)]">
          Presets are stored locally in your browser.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center justify-center rounded-[3px] border border-[var(--ova-border)] bg-[#0a0a0a] px-4 py-2 text-[11px] uppercase tracking-[0.2em] text-[var(--ova-text)] transition-colors hover:border-[var(--ova-text-subtle)] hover:bg-[#141414]"
        >
          Back to invoice
        </Link>
      </div>
    </div>
  );
}
