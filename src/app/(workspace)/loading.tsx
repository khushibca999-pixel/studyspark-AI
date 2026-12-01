export default function WorkspaceLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="min-h-screen bg-background px-4 py-8 sm:px-6 lg:px-10"
    >
      <span className="sr-only">Loading your workspace</span>
      <div className="mx-auto max-w-5xl animate-pulse space-y-5">
        <div className="h-4 w-28 rounded bg-surface-secondary" />
        <div className="h-9 w-64 max-w-full rounded bg-surface-secondary" />
        <div className="h-24 rounded-2xl border border-border bg-surface" />
        <div className="h-48 rounded-2xl border border-border bg-surface" />
      </div>
    </div>
  );
}
