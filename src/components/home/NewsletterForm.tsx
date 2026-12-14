"use client";
import type { FormEvent } from "react";
import { Icon } from "../Icon";
import { useToast } from "../ToastProvider";

export function NewsletterForm() {
  const toast = useToast();
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    e.currentTarget.reset();
    toast("¡Bienvenido al Círculo Biolet!");
  }
  return (
    <form id="nl-form" onSubmit={submit}>
      <label className="sr-only" htmlFor="nl-mail">Correo electrónico</label>
      <input id="nl-mail" type="email" required placeholder="tu@email.com" />
      <button type="submit">Unirme <Icon name="arrow" size={16} /></button>
    </form>
  );
}
