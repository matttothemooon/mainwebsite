// What I offer, as a plain list.
export default function ServiceCards({ services = [] }) {
  if (!services.length) return null;
  return (
    <ul className="services">
      {services.map((s, i) => (
        <li className="service" key={`${s.title}-${i}`}>
          <h3>{s.title}</h3>
          {s.text && <p>{s.text}</p>}
        </li>
      ))}
    </ul>
  );
}
