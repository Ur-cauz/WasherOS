export function Waiting({ error, retry }: { error: string; retry: () => void }) {
  if (!error) return <p className="soft">Loading</p>;
  return (
    <div role="alert">
      <h1>That did not load</h1>
      <p className="lead">{error}</p>
      <button className="main" onClick={retry}>Try again</button>
    </div>
  );
}
