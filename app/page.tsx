"use client";

import { useEffect, useId, useState } from "react";
import { ArrowRight, CheckCircle, AlertCircle, Bolt, Ticket, Shield } from "./icons";

type Status = "idle" | "submitting" | "success" | "error";

type SubmitResult = {
  ok: boolean;
  alreadyOnList?: boolean;
  added?: number;
  count?: number | null;
  merkleRoot?: string;
  proofLength?: number;
};

const ADDR_RE = /^0x[a-fA-F0-9]{40}$/;

function shortAddr(a: string) {
  return `${a.slice(0, 6)}…${a.slice(-4)}`;
}

export default function Home() {
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState<string>("");
  const [result, setResult] = useState<SubmitResult | null>(null);
  const [bear, setBear] = useState<{
    src: string;
    side: "left" | "right";
    edge: "top" | "bottom";
    pos: number;
    key: number;
  } | null>(null);
  const inputId = useId();
  const statusId = useId();

  useEffect(() => {
    // Mirrors Bearth-FE/src/components/bearth/about/RandomBear.tsx
    const BEARS = [
      { url: "/bearth/bear-1.webp", playTime: 4200 },
      { url: "/bearth/bear-2.webp", playTime: 4200 },
      { url: "/bearth/bear-3.webp", playTime: 4500 },
      { url: "/bearth/bear-4.webp", playTime: 5000 },
    ];
    const waitTime = 5000;
    let cancelled = false;
    let showTimeoutId: ReturnType<typeof setTimeout> | undefined;
    let hideTimeoutId: ReturnType<typeof setTimeout> | undefined;

    const scheduleBear = (waitOverride?: number) => {
      if (cancelled) return;
      if (showTimeoutId) clearTimeout(showTimeoutId);
      if (hideTimeoutId) clearTimeout(hideTimeoutId);

      const randomBear = BEARS[Math.floor(Math.random() * BEARS.length)];

      showTimeoutId = setTimeout(() => {
        if (cancelled) return;
        setBear({
          src: randomBear.url,
          side: Math.random() > 0.5 ? "left" : "right",
          edge: Math.random() > 0.5 ? "top" : "bottom",
          pos: Math.random() * 50, // 0–50% from edge
          key: Date.now(),
        });
        hideTimeoutId = setTimeout(() => {
          if (cancelled) return;
          setBear(null);
          scheduleBear();
        }, randomBear.playTime);
      }, waitOverride ?? waitTime);
    };

    scheduleBear(0); // first bear shows immediately
    return () => {
      cancelled = true;
      if (showTimeoutId) clearTimeout(showTimeoutId);
      if (hideTimeoutId) clearTimeout(hideTimeoutId);
    };
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmed = address.trim();
    if (trimmedName.length < 1) {
      setStatus("error");
      setMessage("Please enter your name.");
      return;
    }
    if (!ADDR_RE.test(trimmed)) {
      setStatus("error");
      setMessage("That doesn't look like a valid 0x wallet address.");
      return;
    }
    setStatus("submitting");
    setMessage("");
    setResult(null);
    try {
      const res = await fetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: trimmedName, address: trimmed }),
      });
      const data = (await res.json().catch(() => ({}))) as SubmitResult & {
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setStatus("error");
        setMessage(data?.error || `Submission failed (${res.status}).`);
        return;
      }
      setStatus("success");
      setResult(data);
      setMessage(
        data.alreadyOnList
          ? "You're already on the list. See you at mint."
          : "You're in. We'll see you at mint."
      );
    } catch {
      setStatus("error");
      setMessage("Network error. Please try again.");
    }
  }


  const isError = status === "error";
  const isSuccess = status === "success";
  const isSubmitting = status === "submitting";
  const isLive = true;

  return (
    <main className="relative min-h-screen w-full overflow-hidden flex flex-col items-center px-4 sm:px-6 lg:px-12 pt-24 sm:pt-28 lg:pt-32 xl:pt-36 pb-16 sm:pb-20 lg:pb-24">
      <DecorBackdrop />
      <BearthHeader />

      {/* Random Bear — mirrors Bearth-FE canonical RandomBear behavior */}
      {bear && (
        <img
          key={bear.key}
          src={bear.src}
          alt=""
          aria-hidden="true"
          className={
            "pointer-events-none fixed w-[110px] md:w-[160px] drop-shadow-[0_12px_24px_rgba(0,0,0,0.5)] z-30 " +
            (bear.side === "right"
              ? "motion-safe:animate-[bear-pop-flipped_700ms_ease-out]"
              : "motion-safe:animate-[bear-pop_700ms_ease-out]")
          }
          style={{
            top: bear.edge === "top" ? `${bear.pos}%` : undefined,
            bottom: bear.edge === "bottom" ? `${bear.pos}%` : undefined,
            left: bear.side === "left" ? 0 : undefined,
            right: bear.side === "right" ? 0 : undefined,
            transform: bear.side === "right" ? "scaleX(-1)" : "scaleX(1)",
          }}
        />
      )}

      <div className="relative z-10 w-full max-w-md sm:max-w-lg lg:max-w-6xl xl:max-w-7xl 2xl:max-w-[96rem] mx-auto grid grid-cols-1 lg:grid-cols-12 lg:gap-10 xl:gap-16 lg:items-center">
        {/* LEFT — story column */}
        <div className="lg:col-span-7 flex flex-col items-center lg:items-start gap-6 sm:gap-8 text-center lg:text-left">
          {/* Status badge */}
          <span
            className="rounded-sm text-white text-[10px] font-semibold px-[6px] py-[4px] font-figtree uppercase tracking-wider inline-flex items-center gap-1.5 shrink-0"
            style={{ backgroundColor: isLive ? "var(--status-green)" : "var(--status-yellow)" }}
          >
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-white animate-pulse motion-reduce:animate-none" />
            {isLive ? "Whitelist Live" : "Coming Soon"}
          </span>

          {/* Sticker headline */}
          <h1 className="title-stroke title-strokecolor-black font-black leading-[0.95] tracking-tight text-white text-[2.5rem] sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl 2xl:text-9xl">
            JOIN THE
            <br />
            WHITELIST.
          </h1>

          <p className="text-secondary-foreground text-sm sm:text-base md:text-lg max-w-sm lg:max-w-md leading-snug tracking-tight">
            Drop your wallet address below. Approved addresses get early access
            to the BEARTH mint.
          </p>

          {/* Perks — value preview */}
          <ul className="grid grid-cols-3 gap-2 sm:gap-3 w-full lg:max-w-xl">
            {PERKS.map((p) => (
              <li
                key={p.title}
                className="bg-white/[0.04] border border-white/10 rounded-md p-2.5 sm:p-3 flex flex-col gap-2 text-secondary-foreground text-left"
              >
                <span className="inline-flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-sm bg-[var(--primary)] text-black shrink-0">
                  <p.icon className="h-4 w-4" />
                </span>
                <div className="flex flex-col leading-tight">
                  <span className="font-figtree uppercase text-[9px] sm:text-[10px] tracking-widest text-secondary-foreground/60">
                    {p.label}
                  </span>
                  <span className="text-[13px] sm:text-sm leading-tight tracking-tight">
                    {p.title}
                  </span>
                </div>
              </li>
            ))}
          </ul>

          <p className="hidden lg:block font-figtree uppercase text-[10px] tracking-widest text-secondary-foreground/60">
            BEARTH · BASE SEPOLIA
          </p>
        </div>

        {/* RIGHT — form column */}
        <div className="lg:col-span-5 mt-8 lg:mt-0 w-full relative">
        {/* White content plate */}
        <div className="relative w-full bg-white rounded-lg p-5 sm:p-6 md:p-8 text-left shadow-[0_30px_60px_-20px_rgba(0,0,0,0.4)]">
          {!isSuccess ? (
            <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
              <label
                htmlFor={`${inputId}-name`}
                className="font-figtree uppercase text-xs tracking-wider text-black/70 font-semibold"
              >
                Name
              </label>
              <input
                id={`${inputId}-name`}
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (isError) {
                    setStatus("idle");
                    setMessage("");
                  }
                }}
                placeholder="Your name"
                autoComplete="name"
                disabled={isSubmitting}
                maxLength={80}
                className="w-full rounded-md border border-black/15 px-4 py-3 text-base text-black bg-white outline-none transition-colors duration-200 disabled:opacity-60 focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/30"
              />

              <label
                htmlFor={inputId}
                className="font-figtree uppercase text-xs tracking-wider text-black/70 font-semibold mt-1"
              >
                Wallet address
              </label>
              <input
                id={inputId}
                type="text"
                value={address}
                onChange={(e) => {
                  setAddress(e.target.value);
                  if (isError) {
                    setStatus("idle");
                    setMessage("");
                  }
                }}
                placeholder="0xA1B2…f9C3 (42 characters)"
                autoComplete="off"
                spellCheck={false}
                disabled={isSubmitting}
                aria-invalid={isError}
                aria-describedby={message ? statusId : undefined}
                className={
                  "w-full rounded-md border px-4 py-3 text-base text-black bg-white outline-none font-mono transition-colors duration-200 disabled:opacity-60 " +
                  (isError
                    ? "border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-500/30"
                    : "border-black/15 focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/30")
                }
              />

              <BearthSubmit status={status} />

              {message && (
                <p
                  id={statusId}
                  role={isError ? "alert" : "status"}
                  aria-live="polite"
                  className={
                    "flex items-start gap-2 text-sm leading-tight tracking-tight " +
                    (isError ? "text-red-600" : "text-black/80")
                  }
                >
                  {isError ? (
                    <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                  ) : null}
                  <span>{message}</span>
                </p>
              )}
            </form>
          ) : (
            <SuccessPanel
              name={name}
              address={address}
              result={result}
              message={message}
              statusId={statusId}
            />
          )}
        </div>
        </div>

        <p className="lg:hidden col-span-full mt-6 text-center font-figtree uppercase text-[10px] tracking-widest text-secondary-foreground/60">
          BEARTH · BASE SEPOLIA
        </p>
      </div>
    </main>
  );
}

const PERKS = [
  { label: "01", title: "Early access", icon: Bolt },
  { label: "02", title: "Guaranteed mint slot", icon: Ticket },
  { label: "03", title: "On-chain proof", icon: Shield },
] as const;

function BearthSubmit({ status }: { status: Status }) {
  const isSubmitting = status === "submitting";
  return (
    <button
      type="submit"
      disabled={isSubmitting}
      className="group inline-flex items-center justify-between gap-3 rounded-sm bg-[var(--accent)] text-[var(--accent-foreground)] px-4 py-2 font-figtree uppercase text-sm font-medium hover:brightness-105 transition-[filter,opacity] duration-200 disabled:opacity-60 disabled:cursor-wait cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--primary)]/40 motion-reduce:transition-none"
    >
      <span className="px-2 inline-flex items-center gap-2">
        {isSubmitting && <Spinner className="h-4 w-4" />}
        {isSubmitting ? "SUBMITTING…" : "SUBMIT"}
      </span>
      <span className="rounded-sm bg-black text-white p-0.5 inline-flex items-center justify-center transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0">
        <ArrowRight className="h-6 w-6" />
      </span>
    </button>
  );
}

function SuccessPanel({
  name,
  address,
  result,
  message,
  statusId,
}: {
  name: string;
  address: string;
  result: SubmitResult | null;
  message: string;
  statusId: string;
}) {
  const root = result?.merkleRoot;
  return (
    <div
      id={statusId}
      role="status"
      aria-live="polite"
      className="flex flex-col gap-4"
    >
      <div className="flex items-start gap-3">
        <span className="rounded-sm bg-[var(--status-green)] text-white p-1.5 inline-flex items-center justify-center shrink-0">
          <CheckCircle className="h-5 w-5" />
        </span>
        <div className="flex flex-col leading-tight">
          <span className="font-figtree uppercase text-[10px] tracking-widest text-black/60">
            Status
          </span>
          <span className="text-black text-base font-semibold">{message}</span>
        </div>
      </div>

      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-black/10 pt-4">
        <div>
          <dt className="font-figtree uppercase text-[10px] tracking-widest text-black/60">
            Name
          </dt>
          <dd className="text-sm text-black mt-1 break-words">{name}</dd>
        </div>
        <div>
          <dt className="font-figtree uppercase text-[10px] tracking-widest text-black/60">
            Wallet
          </dt>
          <dd className="font-mono text-sm text-black mt-1">
            {shortAddr(address)}
          </dd>
        </div>
        {root ? (
          <div className="sm:col-span-2">
            <dt className="font-figtree uppercase text-[10px] tracking-widest text-black/60">
              Merkle root
            </dt>
            <dd className="font-mono text-sm text-black mt-1">
              {root.slice(0, 10)}…{root.slice(-8)}
            </dd>
          </div>
        ) : null}
      </dl>
    </div>
  );
}

function Spinner({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`animate-spin motion-reduce:animate-none ${className}`}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="3" fill="none" opacity="0.25" />
      <path
        d="M21 12a9 9 0 0 0-9-9"
        stroke="currentColor"
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  );
}

function DecorBackdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* BEARTH hero scene — full viewport background */}
      <img
        src="/bearth/home-bg.webp"
        alt=""
        className="absolute inset-0 w-full h-full object-cover opacity-50 mix-blend-luminosity"
      />

      {/* Vignette to keep content readable over the scene */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_transparent_0%,_rgba(36,49,95,0.6)_55%,_var(--secondary)_100%)]" />

      {/* Top fade so the header sits clean over the busy scene */}
      <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-[var(--secondary)] to-transparent" />

      {/* BEARTH starfield */}
      <img
        src="/bearth/star.webp"
        alt=""
        className="absolute inset-0 w-full h-full object-cover opacity-30 mix-blend-screen"
      />

      {/* Soft sky glow */}
      <div className="absolute -top-40 left-1/2 -translate-x-1/2 h-[36rem] w-[36rem] rounded-full bg-[var(--primary)]/15 blur-3xl" />

      {/* Subtle dot grid */}
      <div
        className="absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            "radial-gradient(currentColor 1px, transparent 1px)",
          backgroundSize: "24px 24px",
          color: "#ffffff",
        }}
      />
    </div>
  );
}

function BearthHeader() {
  return (
    <header className="absolute top-0 left-0 right-0 z-20 px-4 sm:px-6 lg:px-12 py-4 sm:py-5 flex items-center">
      <a href="#" aria-label="BEARTH home" className="inline-flex items-center">
        <img
          src="/bearth/home-logo.svg"
          alt="BEARTH"
          className="h-5 sm:h-6 w-auto"
        />
      </a>
    </header>
  );
}
