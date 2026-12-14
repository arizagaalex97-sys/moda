"use client";
/* Calificaciones de clientes (1 a 5 estrellas).
   Demo: se guardan en localStorage, igual que las cuentas y los pedidos. */
import { useMemo, useState, useSyncExternalStore, type FormEvent } from "react";
import { useToast } from "../ToastProvider";
import { useSession } from "@/lib/auth";

const KEY = "biolet.ratings";
interface Rating { user: string; stars: number; date: string }

const listeners = new Set<() => void>();
function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}
const raw = () => {
  try { return localStorage.getItem(KEY) ?? "[]"; } catch { return "[]"; }
};
const parse = (s: string): Rating[] => {
  try {
    const v = JSON.parse(s);
    return Array.isArray(v) ? v : [];
  } catch { return []; }
};

const Stars = ({ n }: { n: number }) => (
  <span className="stars-static" role="img" aria-label={`${n} de 5 estrellas`}>
    {"★".repeat(n)}<span className="off">{"★".repeat(5 - n)}</span>
  </span>
);

export function Ratings() {
  const toast = useToast();
  const session = useSession();
  const data = useSyncExternalStore(subscribe, raw, () => "[]");
  const list = useMemo(() => parse(data), [data]);
  const [typed, setTyped] = useState<string | null>(null);
  const [stars, setStars] = useState(0);
  const [hover, setHover] = useState(0);
  const [error, setError] = useState("");

  /* si el cliente inició sesión, se sugiere su nombre */
  const user = typed ?? (session?.role === "client" ? session.name : "");
  const average = list.length ? list.reduce((a, r) => a + r.stars, 0) / list.length : 0;

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const name = user.trim();
    if (!name) return setError("Escribe tu usuario.");
    if (!stars) return setError("Elige de 1 a 5 estrellas.");
    /* un voto por usuario: si vuelve a calificar, se actualiza */
    const others = parse(raw()).filter((r) => r.user.toLowerCase() !== name.toLowerCase());
    try {
      localStorage.setItem(KEY, JSON.stringify([{ user: name, stars, date: new Date().toISOString() }, ...others]));
    } catch {
      return setError("No se pudo guardar en este navegador.");
    }
    listeners.forEach((l) => l());
    setError("");
    setStars(0);
    setTyped(null);
    toast("¡Gracias por tu calificación!");
  }

  return (
    <div className="ratings">
      <form className="rating-card" onSubmit={submit} noValidate>
        <div className="field">
          <label htmlFor="rating-user">Tu usuario</label>
          <input id="rating-user" className="input" maxLength={30} placeholder="Ej. maria123"
            value={user} onChange={(e) => setTyped(e.target.value)} />
        </div>
        <fieldset className="star-input">
          <legend>Tu calificación</legend>
          <div onMouseLeave={() => setHover(0)}>
            {[1, 2, 3, 4, 5].map((n) => (
              <label key={n} className={n <= (hover || stars) ? "on" : ""} onMouseEnter={() => setHover(n)}>
                <input type="radio" name="stars" className="sr-only" value={n}
                  checked={stars === n} onChange={() => setStars(n)} />
                <span aria-hidden="true">★</span>
                <span className="sr-only">{n} de 5 estrellas</span>
              </label>
            ))}
          </div>
        </fieldset>
        <p className="auth-err" role="alert">{error}</p>
        <button className="btn btn-primary" type="submit">Enviar calificación</button>
      </form>

      <div className="rating-card">
        {list.length === 0 ? (
          <p className="rating-empty">Todavía no hay calificaciones. ¡Sé la primera persona en opinar!</p>
        ) : (
          <>
            <p className="rating-average">
              <b className="display">{average.toFixed(1)}</b>
              <span><Stars n={Math.round(average)} /><br />{list.length} {list.length === 1 ? "calificación" : "calificaciones"}</span>
            </p>
            <ul className="rating-list">
              {list.slice(0, 5).map((r) => (
                <li key={r.user}><b>{r.user}</b><Stars n={r.stars} /></li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}
