"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "../Icon";
import { AuthTop } from "./AuthTop";
import { Check, PasswordField } from "./PasswordField";
import { Auth, useSession } from "@/lib/auth";

export function AdminLoginForm() {
  const router = useRouter();
  const session = useSession();
  const [error, setError] = useState("");
  const [remember, setRemember] = useState(true);
  const [shaking, setShaking] = useState(false);
  const user = useRef<HTMLInputElement>(null);
  const pass = useRef<HTMLInputElement>(null);
  const isAdmin = session?.role === "admin";

  /* si ya hay sesión de administrador, directo al panel */
  useEffect(() => { if (isAdmin) router.replace("/admin"); }, [isAdmin, router]);
  if (isAdmin) return null;

  function fail(msg: string, input?: HTMLInputElement | null) {
    setError(msg);
    setShaking(false); requestAnimationFrame(() => setShaking(true));
    input?.focus();
  }

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const u = user.current!, p = pass.current!;
    if (!u.value.trim()) return fail("Ingresa el usuario.", u);
    if (!p.value) return fail("Ingresa la contraseña.", p);
    if (Auth.loginAdmin(u.value, p.value, remember)) router.push("/admin");
    else { fail("Usuario o contraseña incorrectos.", p); p.select(); }
  }

  return (
    <main className="auth" id="main">
      <div className={"auth-card" + (shaking ? " shake" : "")} onAnimationEnd={(e) => { if (e.target === e.currentTarget) setShaking(false); }}>
        <AuthTop />
        <p className="eyebrow">Panel de administración</p>
        <h1 className="display">Acceso administrador</h1>
        <form id="admin-form" noValidate onSubmit={submit}>
          <div className="field"><label htmlFor="au">Usuario</label><input className="input" id="au" ref={user} autoComplete="username" required /></div>
          <PasswordField label="Contraseña" id="ap" ref={pass} autoComplete="current-password" required />
          <Check checked={remember} onChange={setRemember}>Mantener sesión iniciada en este equipo</Check>
          <p className="auth-err" role="alert" aria-live="assertive">{error}</p>
          <button className="btn btn-primary" type="submit">Ingresar al panel <Icon name="arrow" size={16} /></button>
        </form>
        <p className="auth-alt"><span>¿Eres cliente?</span><Link href="/login-cliente">Ingresa aquí</Link><Link href="/">Volver a la tienda</Link></p>
      </div>
    </main>
  );
}
