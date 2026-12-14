"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "../Icon";
import { AuthTop } from "./AuthTop";
import { Check, PasswordField } from "./PasswordField";
import { Auth, nextPath, useSession } from "@/lib/auth";
import { useHash } from "@/lib/useHash";

const EMAIL_RE = /^\S+@\S+\.\S+$/;

/** Ingresar / crear cuenta de clientes (migrado de la rama cliente de js/login.js). */
export function ClientAuthForm() {
  const router = useRouter();
  const session = useSession();
  const hash = useHash();
  const [picked, setPicked] = useState<"in" | "up" | null>(null);
  const tab = picked ?? (hash === "#registro" ? "up" : "in");
  const [errIn, setErrIn] = useState("");
  const [errUp, setErrUp] = useState("");
  const [remember, setRemember] = useState(true);
  const [terms, setTerms] = useState(false);
  const [shaking, setShaking] = useState(false);

  const le = useRef<HTMLInputElement>(null), lp = useRef<HTMLInputElement>(null);
  const rn = useRef<HTMLInputElement>(null), re = useRef<HTMLInputElement>(null);
  const rp = useRef<HTMLInputElement>(null), rp2 = useRef<HTMLInputElement>(null);

  const isClient = session?.role === "client";
  useEffect(() => { if (isClient) router.replace(nextPath()); }, [isClient, router]);
  if (isClient) return null;

  const fail = (set: (m: string) => void, msg: string, input: HTMLInputElement | null) => { set(msg); setShaking(false); requestAnimationFrame(() => setShaking(true)); input?.focus(); };

  function login(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const m = le.current!, p = lp.current!;
    if (!EMAIL_RE.test(m.value)) return fail(setErrIn, "Ingresa un correo válido.", m);
    if (!p.value) return fail(setErrIn, "Ingresa la contraseña.", p);
    if (Auth.loginClient(m.value, p.value, remember)) router.push(nextPath());
    else fail(setErrIn, "Correo o contraseña incorrectos. ¿Aún no tienes cuenta? Crea una.", p);
  }

  function register(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const n = rn.current!, m = re.current!, p = rp.current!, p2 = rp2.current!;
    if (n.value.trim().length < 3) return fail(setErrUp, "Ingresa tu nombre completo.", n);
    if (!EMAIL_RE.test(m.value)) return fail(setErrUp, "Ingresa un correo válido.", m);
    if (p.value.length < 4) return fail(setErrUp, "La contraseña debe tener al menos 4 caracteres.", p);
    if (p.value !== p2.value) return fail(setErrUp, "Las contraseñas no coinciden.", p2);
    if (!terms) return fail(setErrUp, "Debes aceptar los términos y condiciones.", null);
    const r = Auth.register(n.value, m.value, p.value, remember);
    if ("error" in r) return fail(setErrUp, r.error, m);
    router.push(nextPath());
  }

  return (
    <main className="auth" id="main">
      <div className={"auth-card" + (shaking ? " shake" : "")} onAnimationEnd={(e) => { if (e.target === e.currentTarget) setShaking(false); }}>
        <AuthTop />
        <p className="eyebrow">Clientes</p>
        <h1 className="display" id="c-title">{tab === "in" ? "Ingresar" : "Crear cuenta"}</h1>
        <div className="auth-tabs" role="tablist" aria-label="Acceso de clientes">
          <button type="button" role="tab" id="tab-in" aria-selected={tab === "in"} aria-controls="client-login" onClick={() => setPicked("in")}>Ingresar</button>
          <button type="button" role="tab" id="tab-up" aria-selected={tab === "up"} aria-controls="client-register" onClick={() => setPicked("up")}>Crear cuenta</button>
        </div>

        <form id="client-login" role="tabpanel" aria-labelledby="tab-in" noValidate hidden={tab !== "in"} onSubmit={login}>
          <div className="field"><label htmlFor="le">Correo electrónico</label><input className="input" id="le" ref={le} type="email" autoComplete="email" required /></div>
          <PasswordField label="Contraseña" id="lp" ref={lp} autoComplete="current-password" required />
          <Check checked={remember} onChange={setRemember}>Mantener sesión iniciada</Check>
          <p className="auth-err" role="alert" aria-live="assertive">{errIn}</p>
          <button className="btn btn-primary" type="submit">Ingresar <Icon name="arrow" size={16} /></button>
        </form>

        <form id="client-register" role="tabpanel" aria-labelledby="tab-up" noValidate hidden={tab !== "up"} onSubmit={register}>
          <div className="field"><label htmlFor="rn">Nombre completo</label><input className="input" id="rn" ref={rn} autoComplete="name" required /></div>
          <div className="field"><label htmlFor="re">Correo electrónico</label><input className="input" id="re" ref={re} type="email" autoComplete="email" required /></div>
          <PasswordField label="Contraseña (mínimo 4 caracteres)" id="rp" ref={rp} autoComplete="new-password" required />
          <PasswordField label="Repite la contraseña" id="rp2" ref={rp2} autoComplete="new-password" required />
          <Check checked={terms} onChange={setTerms}>Acepto los términos y condiciones</Check>
          <Check checked={remember} onChange={setRemember}>Mantener sesión iniciada</Check>
          <p className="auth-err" role="alert" aria-live="assertive">{errUp}</p>
          <button className="btn btn-primary" type="submit">Crear mi cuenta <Icon name="arrow" size={16} /></button>
        </form>

        <p className="auth-alt"><span>¿Eres administrador?</span><Link href="/login-admin">Acceso al panel</Link><Link href="/">Volver a la tienda</Link></p>
      </div>
    </main>
  );
}
