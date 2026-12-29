import { ServiceActivity } from '@/lib/types';

const when = (time: string) => new Date(time).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });

export function Activity({ items }: { items: ServiceActivity[] }) {
  return (
    <section>
      <h2>Last washes</h2>
      {items.length === 0 ? <p className="soft">No cars washed yet.</p> : (
        <ul className="rows">
          {items.map((item) => (
            <li key={`${item.carId}-${item.servicedAt}`}>
              <div><b>{item.ownerName}</b><span>{item.carId}</span></div>
              <span>{when(item.servicedAt)}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
