import React from "react";

export function SampleBadge({
  label = "Sample design",
  className = "",
}: {
  label?: string;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-sm border border-brass/50 bg-charcoal/75 px-2.5 py-1 text-[10px] font-medium tracking-[0.16em] text-ivory uppercase backdrop-blur-sm ${className}`}
    >
      {label}
    </span>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = "left",
  dark = false,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: "left" | "center";
  dark?: boolean;
}) {
  const isCenter = align === "center";
  return (
    <div className={isCenter ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      {eyebrow && (
        <div
          className={`mb-3 flex items-center gap-3 ${isCenter ? "justify-center" : ""}`}
        >
          <span className="h-px w-8 bg-brass" />
          <span
            className={`text-[11px] font-semibold tracking-[0.22em] uppercase ${
              dark ? "text-brass-light" : "text-brass-dark"
            }`}
          >
            {eyebrow}
          </span>
          {isCenter && <span className="h-px w-8 bg-brass" />}
        </div>
      )}
      <h2
        className={`font-serif text-3xl leading-[1.12] font-medium tracking-tight sm:text-4xl lg:text-[2.75rem] ${
          dark ? "text-ivory" : "text-charcoal"
        }`}
      >
        {title}
      </h2>
      {subtitle && (
        <p
          className={`mt-4 text-sm leading-relaxed sm:text-base ${
            dark ? "text-ivory/75" : "text-muted"
          }`}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}
