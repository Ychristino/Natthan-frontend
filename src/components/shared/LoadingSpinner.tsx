export function LoadingSpinner() {
  return (
    <div className="flex justify-center items-center py-12" role="status" aria-label="Carregando">
      <div className="animate-spin h-7 w-7 border-2 border-trail-200 border-t-copper-500 rounded-full" />
    </div>
  );
}
