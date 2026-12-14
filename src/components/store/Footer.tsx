import Link from "next/link";
import { LogoMark } from "../Logo";

export function Footer() {
  return (
    <footer className="footer">
      <div className="cols">
        <div>
          <p className="logo" style={{ fontSize: "2.6rem" }}><LogoMark /></p>
          <p style={{ marginTop: "1rem", maxWidth: "22rem", color: "rgba(248,238,246,.6)", fontSize: ".9rem" }}>
            Prendas esenciales, proporciones inesperadas y una actitud que no sigue reglas.
          </p>
        </div>
        <div>
          <h4>Tienda</h4>
          <ul>
            <li><Link href="/productos">Todos los productos</Link></li>
            <li><Link href={`/productos?cat=${encodeURIComponent("Sastrería")}`}>Sastrería</Link></li>
            <li><Link href="/productos?cat=Abrigos">Abrigos</Link></li>
          </ul>
        </div>
        <div>
          <h4>Estudio</h4>
          <ul>
            <li><Link href="/#manifiesto">Manifiesto</Link></li>
            <li><Link href="/#newsletter">Círculo Biolet</Link></li>
            <li><Link href="/admin">Administración</Link></li>
          </ul>
        </div>
        <div>
          <h4>Ayuda</h4>
          <ul>
            <li><a href="#">Envíos y cambios</a></li>
            <li><a href="#">Guía de tallas</a></li>
            <li><a href="#">Contacto</a></li>
          </ul>
        </div>
      </div>
      <div className="legal">
        <p>© 2026 Moda Biolet Studio</p>
        <p>Diseñado para moverse contigo</p>
      </div>
    </footer>
  );
}
