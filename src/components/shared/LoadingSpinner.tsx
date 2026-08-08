export function LoadingSpinner() {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3" role="status" aria-label="Carregando">
      <div className="relative w-8 h-8">
        <div className="absolute inset-0 rounded-full border-2 border-trail-200" />
        <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-copper-500 animate-spin" />
      </div>
      <span className="text-[11px] font-display font-bold uppercase tracking-[0.2em] text-trail-400">
        Carregando
      </span>
    </div>
  );
}
