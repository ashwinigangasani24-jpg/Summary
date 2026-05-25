export default function LoadingSpinner({ label = 'Generating summary...' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-16">
      <div className="relative h-14 w-14">
        <div className="absolute inset-0 rounded-full border-2 border-white/10" />
        <div className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-cyan-400" />
      </div>
      <p className="text-sm text-slate-400">{label}</p>
      <div className="h-1.5 w-40 overflow-hidden rounded-full bg-white/10">
        <div className="h-full w-full shimmer-bg rounded-full" />
      </div>
    </div>
  );
}
