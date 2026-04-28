type IconProps = { className?: string };

function base(props: IconProps) {
  return {
    viewBox: "0 0 24 24",
    fill: "none" as const,
    stroke: "currentColor",
    strokeWidth: 2.5,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className: props.className ?? "",
    "aria-hidden": true as const,
  };
}

export function ArrowRight({ className = "" }: IconProps) {
  return (
    <svg {...base({ className })} strokeWidth={3}>
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </svg>
  );
}

export function CheckCircle({ className = "" }: IconProps) {
  return (
    <svg {...base({ className })}>
      <circle cx="12" cy="12" r="10" />
      <path d="m8.5 12.5 2.5 2.5 4.5-5" />
    </svg>
  );
}

export function AlertCircle({ className = "" }: IconProps) {
  return (
    <svg {...base({ className })}>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 8v4" />
      <path d="M12 16h.01" />
    </svg>
  );
}

export function Bolt({ className = "" }: IconProps) {
  return (
    <svg {...base({ className })}>
      <path d="M13 2 4 14h7l-1 8 9-12h-7l1-8z" />
    </svg>
  );
}

export function Ticket({ className = "" }: IconProps) {
  return (
    <svg {...base({ className })}>
      <path d="M3 9a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4V9z" />
      <path d="M13 7v10" strokeDasharray="2 2" />
    </svg>
  );
}

export function Shield({ className = "" }: IconProps) {
  return (
    <svg {...base({ className })}>
      <path d="M12 3 4 6v6c0 4.5 3.4 8.5 8 9 4.6-.5 8-4.5 8-9V6l-8-3z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}
