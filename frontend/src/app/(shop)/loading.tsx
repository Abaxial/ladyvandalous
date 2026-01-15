export default function Loading() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="text-center">
        <div className="w-16 h-16 border-4 border-brand-muted border-t-brand-primary rounded-full animate-spin mx-auto mb-4" />
        <p className="text-brand-text-muted animate-pulse">Loading something delightful...</p>
      </div>
    </div>
  );
}
