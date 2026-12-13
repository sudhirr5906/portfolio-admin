import Link from "next/link";

export default function AdminNotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-950 px-4 text-center">
      <span className="font-mono text-xs uppercase tracking-widest text-sky-400">
        404 — Not Found
      </span>
      <h1 className="mt-2 text-2xl font-bold text-white">Page Not Found</h1>
      <p className="mt-2 text-sm text-slate-400">
        The requested admin route does not exist.
      </p>
      <Link
        href="/"
        className="mt-5 rounded-xl bg-sky-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-sky-400"
      >
        Back to Dashboard
      </Link>
    </div>
  );
}
