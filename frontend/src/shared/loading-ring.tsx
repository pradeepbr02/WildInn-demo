export function LoadingRing({ label }: { label: string }) {
  return <span className="wild-loading-ring" role="status" aria-label={label} />;
}

export function PageProgress({ label }: { label: string }) {
  return (
    <div className="wild-page-progress">
      <LoadingRing label={label} />
    </div>
  );
}
