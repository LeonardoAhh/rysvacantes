import { clientLogos } from "./about-content"
import "./about-clients.css"

export function AboutClients() {
  return (
    <div className="about-clients">
      <h3>Empresas con las que hemos trabajado</h3>
      <ul className="about-clients-grid">
        {clientLogos.map((client) => (
          <li className="about-client-item" key={client.name}>
            <img
              alt={client.name}
              data-invert-on-dark={
                "invertOnDark" in client ? client.invertOnDark : undefined
              }
              decoding="async"
              height={client.height}
              loading="lazy"
              src={client.image}
              width={client.width}
            />
          </li>
        ))}
      </ul>
    </div>
  )
}
