export default function AppBootLoader() {
  return (
    <div
      className="flex min-h-screen items-center justify-center bg-gray-50 text-[#007145]"
      role="status"
      aria-live="polite"
    >
      <div className="flex flex-col items-center gap-3">
        <span className="h-10 w-10 animate-spin rounded-full border-4 border-[#007145] border-t-transparent" />
        <span className="text-sm font-medium">Loading Nushopa…</span>
      </div>
    </div>
  );
}
