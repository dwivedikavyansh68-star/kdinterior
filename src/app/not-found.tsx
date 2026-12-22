import Link from "next/link";
import { ArrowLeft, Compass, Calculator, Images } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-[75vh] items-center justify-center bg-ivory px-6 py-20">
      <div className="mx-auto max-w-xl text-center">
        <span className="text-[11px] font-semibold tracking-[0.26em] text-brass-dark uppercase">
          Page Not Found
        </span>
        <h1 className="mt-4 font-serif text-7xl font-medium text-charcoal sm:text-8xl">
          404
        </h1>
        <div className="brass-rule mx-auto my-6 w-28" />
        <p className="text-sm leading-relaxed text-muted sm:text-base">
          The room or page you were looking for could not be found. Let us guide you back
          to explore our turnkey interior services and designs.
        </p>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-sm bg-charcoal px-5 py-3 text-xs font-semibold tracking-[0.14em] text-ivory uppercase transition hover:bg-walnut"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back Home
          </Link>
          <Link
            href="/services"
            className="inline-flex items-center gap-2 rounded-sm border border-line bg-cream px-5 py-3 text-xs font-semibold tracking-[0.14em] text-charcoal uppercase transition hover:border-brass"
          >
            <Compass className="h-3.5 w-3.5 text-brass-dark" />
            Services
          </Link>
          <Link
            href="/gallery"
            className="inline-flex items-center gap-2 rounded-sm border border-line bg-cream px-5 py-3 text-xs font-semibold tracking-[0.14em] text-charcoal uppercase transition hover:border-brass"
          >
            <Images className="h-3.5 w-3.5 text-brass-dark" />
            Gallery
          </Link>
          <Link
            href="/estimator"
            className="inline-flex items-center gap-2 rounded-sm border border-brass bg-brass/15 px-5 py-3 text-xs font-semibold tracking-[0.14em] text-charcoal uppercase transition hover:bg-brass"
          >
            <Calculator className="h-3.5 w-3.5" />
            Cost Estimator
          </Link>
        </div>
      </div>
    </div>
  );
}
