export default function Loading(){
  return <section className="section"><h2>Loading designs…</h2><div className="grid">{[1,2,3,4].map(i=><div key={i} className="card skeleton-card"/>)}</div></section>;
}
