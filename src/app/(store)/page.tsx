import Link from "next/link";
import { Icon } from "@/components/Icon";
import { Categories } from "@/components/home/Categories";
import { Featured } from "@/components/home/Featured";
import { NewsletterForm } from "@/components/home/NewsletterForm";
import { Ratings } from "@/components/home/Ratings";
import { artUri } from "@/lib/art";

export default function Home() {
  return (
    <main id="main">
      <section className="hero" aria-labelledby="h1">
        <div>
          <p className="eyebrow" style={{ display: "flex", alignItems: "center", gap: ".8rem" }}>
            <span style={{ width: "2rem", height: "2px", background: "var(--ink)" }} />
            Otoño / Invierno 2026
          </p>
          <h1 id="h1" className="display" style={{ marginTop: "1.5rem" }}>Forma<br /><span>libre.</span></h1>
          <p className="lead">Prendas esenciales, proporciones inesperadas y una actitud que no sigue reglas.</p>
          <div className="flex flex-wrap gap-3 mt-8">
            <Link className="btn btn-primary" href="/productos">Descubrir colección <Icon name="arrow" size={16} /></Link>
            <a className="btn btn-ghost" href="#manifiesto">Nuestro manifiesto</a>
          </div>
        </div>
        <div className="hero-art" role="img" aria-label="Composición de prendas de la nueva colección">
          <img id="hero1" alt="" width={300} height={400} src={artUri("blazer", "negro")} />
          <img id="hero2" alt="" width={300} height={400} src={artUri("vestido", "crema")} />
          <img id="hero3" alt="" width={300} height={400} src={artUri("chaqueta", "verde")} />
          <span className="hero-tag">Nueva colección</span>
        </div>
      </section>

      <div className="perks" aria-label="Beneficios">
        <div className="perk"><span className="ic"><Icon name="truck" /></span><div><b>Envío gratis</b><span className="m">desde Bs 700</span></div></div>
        <div className="perk"><span className="ic"><Icon name="refresh" /></span><div><b>Cambios 30 días</b><span className="m">sin preguntas</span></div></div>
        <div className="perk"><span className="ic"><Icon name="leaf" /></span><div><b>Materiales honestos</b><span className="m">producción consciente</span></div></div>
        <div className="perk"><span className="ic"><Icon name="shield" /></span><div><b>Pago seguro</b><span className="m">tarjeta, QR y transferencia</span></div></div>
      </div>

      <section className="section" aria-labelledby="t-cat">
        <div className="section-head">
          <div>
            <p className="eyebrow">Explora por línea</p>
            <h2 id="t-cat" className="display" style={{ marginTop: ".6rem" }}>Colecciones</h2>
          </div>
        </div>
        <Categories />
      </section>

      <section className="section" style={{ paddingTop: 0 }} id="productos" aria-labelledby="t-new">
        <div className="section-head">
          <div>
            <p className="eyebrow">Selección 01—04</p>
            <h2 id="t-new" className="display" style={{ marginTop: ".6rem" }}>Recién llegados</h2>
          </div>
          <Link className="link-arrow" href="/productos">Ver todo <Icon name="arrow" size={16} /></Link>
        </div>
        <Featured />
      </section>

      <section className="manifesto" id="manifiesto" aria-labelledby="t-man">
        <div className="art">
          <img id="man-img" alt="Vestido de líneas limpias" width={300} height={400} src={artUri("vestido", "arena")} />
        </div>
        <div className="txt">
          <p className="eyebrow">Nuestro manifiesto</p>
          <h2 id="t-man" className="display">Menos ruido.<br />Más intención.</h2>
          <p>Diseñamos prendas que viven más allá de una temporada. Materiales honestos, producción consciente y formas que se adaptan a ti, no al revés.</p>
          <Link className="link-arrow" style={{ marginTop: "2rem", alignSelf: "flex-start", borderColor: "currentColor" }} href="/productos">
            Conoce la colección <Icon name="arrow" size={16} />
          </Link>
        </div>
      </section>

      <section className="section" id="calificar" aria-labelledby="t-cal">
        <div className="section-head">
          <div>
            <p className="eyebrow">Tu opinión cuenta</p>
            <h2 id="t-cal" className="display" style={{ marginTop: ".6rem" }}>Califícanos</h2>
          </div>
        </div>
        <Ratings />
      </section>

      <section className="newsletter" id="newsletter" aria-labelledby="t-nl">
        <p className="eyebrow" style={{ color: "inherit" }}>Círculo Biolet</p>
        <h2 id="t-nl" className="display">Entra antes que nadie.</h2>
        <p style={{ marginTop: "1.2rem", opacity: 0.85 }}>Acceso anticipado, ediciones limitadas y notas desde nuestro estudio.</p>
        <NewsletterForm />
      </section>
    </main>
  );
}
