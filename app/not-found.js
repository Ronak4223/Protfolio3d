import Link from "next/link";
import Logo from "@/components/Logo";
export const metadata = { title: "Page not found — Ronak Singh" };
export default function NotFound() {
  return (
    <main className="font-body atmo-contact grid min-h-[100svh] place-items-center px-6 text-center">
      <div>
        <Logo className="text-[3.2rem] text-navy" />
        <h1 className="t-h2 mt-6">This page doesn’t exist</h1>
        <p className="t-lead mx-auto mt-4 max-w-[26rem] text-navy/70">The link may be old or mistyped.</p>
        <Link href="/" className="btn-navy mt-9 inline-flex min-h-[3.6rem] px-8 text-[1rem] font-bold">Back to the portfolio</Link>
      </div>
    </main>
  );
}
