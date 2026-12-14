"use client";
/* CRUD de productos (migrado de renderProducts()/openForm()/validate() en js/admin.js). */
import { useRef, useState, type FormEvent } from "react";
import { Icon } from "../Icon";
import { useToast } from "../ToastProvider";
import { StockBar } from "./shared";
import { COLORS, TYPES, artUri, type ColorKey, type TypeKey } from "@/lib/art";
import { money } from "@/lib/format";
import { CATS, Store, productImage, useDB, type Category, type Product } from "@/lib/store";

interface Form {
  name: string; cat: Category; badge: string; price: string; stock: string;
  type: TypeKey; color: ColorKey; img: string; active: boolean;
}
type Errors = Partial<Record<"name" | "price" | "stock", string>>;

const toForm = (p: Product | null): Form => ({
  name: p?.name || "",
  cat: p?.category || CATS[0],
  badge: p?.badge || "",
  price: p?.price != null ? String(p.price) : "",
  stock: p?.stock != null ? String(p.stock) : "",
  type: p?.type || "camisa",
  color: p?.color || "negro",
  img: p?.imageUrl || "",
  active: p ? p.active : true,
});

export function ProductsView() {
  const db = useDB();
  const toast = useToast();
  const [q, setQ] = useState("");
  const [form, setForm] = useState<Form>(toForm(null));
  const [errors, setErrors] = useState<Errors>({});
  const [editing, setEditing] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState<Product | null>(null);
  const dlg = useRef<HTMLDialogElement>(null);
  const dlgDel = useRef<HTMLDialogElement>(null);

  const list = db.products.filter((p) => (p.name + p.category).toLowerCase().includes(q.toLowerCase()));
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => ({ ...f, [k]: v }));

  function openForm(p: Product | null) {
    setEditing(p);
    setForm(toForm(p));
    setErrors({});
    dlg.current?.showModal();
  }

  function validate(): boolean {
    const bad: Errors = {};
    if (form.name.trim().length < 3) bad.name = "Mínimo 3 caracteres.";
    if (!(+form.price > 0)) bad.price = "Ingresa un precio mayor a 0.";
    if (!(form.stock !== "" && +form.stock >= 0 && Number.isInteger(+form.stock))) bad.stock = "Ingresa un entero ≥ 0.";
    setErrors(bad);
    return !Object.keys(bad).length;
  }

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!validate()) return;
    Store.saveProduct({
      ...(editing || {}),
      name: form.name.trim(),
      category: form.cat,
      badge: form.badge,
      price: +form.price,
      stock: +form.stock,
      type: form.type,
      color: form.color,
      imageUrl: form.img.trim() || undefined,
      active: form.active,
    });
    dlg.current?.close();
    toast(editing ? "Producto actualizado" : "Producto creado");
  }

  function askDelete(p: Product) {
    setDeleting(p);
    const d = dlgDel.current!;
    d.returnValue = "";
    d.showModal();
  }

  const status = (p: Product) =>
    !p.active ? <span className="pill mute">Oculto</span>
    : p.stock === 0 ? <span className="pill bad">Agotado</span>
    : p.stock <= 5 ? <span className="pill warn">Stock bajo</span>
    : <span className="pill ok">Activo</span>;

  return (
    <section className="view" id="v-productos" aria-label="Productos">
      <div className="panel">
        <div className="panel-head">
          <div>
            <h2>Catálogo de productos</h2>
            <p className="sub" id="p-count">{db.products.length} productos · {db.products.filter((p) => p.active).length} visibles en la tienda</p>
          </div>
          <div className="row-actions">
            <label className="field-inline">
              <Icon name="search" size={18} />
              <span className="sr-only">Buscar producto</span>
              <input id="p-q" type="search" placeholder="Buscar…" value={q} onChange={(e) => setQ(e.target.value)} />
            </label>
            <button className="btn btn-primary btn-sm" id="new-p" type="button" onClick={() => openForm(null)}>
              <Icon name="plus" size={16} />Nuevo producto
            </button>
          </div>
        </div>
        <div className="table-wrap">
          <table className="t" id="t-products">
            <thead>
              <tr><th>Producto</th><th>Categoría</th><th className="num">Precio</th><th>Stock</th><th>Estado</th><th className="act">Acciones</th></tr>
            </thead>
            <tbody>
              {list.length ? list.map((p) => (
                <tr key={p.id}>
                  <td><div className="prod"><img src={productImage(p)} alt="" /><div><b>{p.name}</b><small>SKU NM-{String(p.id).padStart(3, "0")}</small></div></div></td>
                  <td>{p.category}</td>
                  <td className="num">{money(p.price)}</td>
                  <td><StockBar n={p.stock} /></td>
                  <td>{status(p)}</td>
                  <td className="act">
                    <button className="icon-btn" type="button" aria-label={`Editar ${p.name}`} onClick={() => openForm(p)}><Icon name="edit" size={18} /></button>
                    <button className="icon-btn" type="button" aria-label={`Eliminar ${p.name}`} onClick={() => askDelete(p)}><Icon name="trash" size={18} /></button>
                  </td>
                </tr>
              )) : (
                <tr><td colSpan={6} className="empty">No hay productos que coincidan.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal crear / editar */}
      <dialog className="modal" id="dlg-product" ref={dlg} aria-labelledby="dlg-title">
        <form method="dialog" id="form-product" noValidate onSubmit={submit}>
          <div className="mh">
            <h2 className="display" id="dlg-title">{editing ? "Editar producto" : "Nuevo producto"}</h2>
            <button className="icon-btn" type="button" aria-label="Cerrar" onClick={() => dlg.current?.close()}><Icon name="close" /></button>
          </div>
          <div className="mb">
            <div className="form2">
              <div className="field span2">
                <label htmlFor="f-name">Nombre</label>
                <input className="input" id="f-name" maxLength={48} required value={form.name} onChange={(e) => set("name", e.target.value)} aria-invalid={errors.name ? true : undefined} />
                <span className="err" id="e-name">{errors.name}</span>
              </div>
              <div className="field">
                <label htmlFor="f-cat">Categoría</label>
                <select className="input" id="f-cat" value={form.cat} onChange={(e) => set("cat", e.target.value as Category)}>
                  {CATS.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="field">
                <label htmlFor="f-badge">Etiqueta</label>
                <select className="input" id="f-badge" value={form.badge} onChange={(e) => set("badge", e.target.value)}>
                  <option value="">Sin etiqueta</option>
                  <option>NUEVO</option>
                  <option>EDICIÓN LIMITADA</option>
                  <option>ÚLTIMAS UNIDADES</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="f-price">Precio (Bs)</label>
                <input className="input" id="f-price" type="number" min={1} step={1} required value={form.price} onChange={(e) => set("price", e.target.value)} aria-invalid={errors.price ? true : undefined} />
                <span className="err" id="e-price">{errors.price}</span>
              </div>
              <div className="field">
                <label htmlFor="f-stock">Stock (unidades)</label>
                <input className="input" id="f-stock" type="number" min={0} step={1} required value={form.stock} onChange={(e) => set("stock", e.target.value)} aria-invalid={errors.stock ? true : undefined} />
                <span className="err" id="e-stock">{errors.stock}</span>
              </div>
              <div className="field">
                <label htmlFor="f-type">Tipo de prenda</label>
                <select className="input" id="f-type" value={form.type} onChange={(e) => set("type", e.target.value as TypeKey)}>
                  {Object.entries(TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </div>
              <div className="field">
                <label htmlFor="f-color">Color</label>
                <select className="input" id="f-color" value={form.color} onChange={(e) => set("color", e.target.value as ColorKey)}>
                  {Object.entries(COLORS).map(([k, v]) => <option key={k} value={k}>{v.name}</option>)}
                </select>
              </div>
              <div className="field span2">
                <label htmlFor="f-img">URL de imagen (opcional)</label>
                <input className="input" id="f-img" type="url" placeholder="https://… (vacío = ilustración automática)" value={form.img} onChange={(e) => set("img", e.target.value)} />
              </div>
              <div className="preview span2">
                <img id="f-prev" alt="Vista previa" width={60} height={80} src={form.img.trim() || artUri(form.type, form.color)} />
                <label className="switch"><input type="checkbox" id="f-active" checked={form.active} onChange={(e) => set("active", e.target.checked)} />Visible en la tienda</label>
              </div>
            </div>
          </div>
          <div className="mf">
            <button className="btn btn-ghost" type="button" onClick={() => dlg.current?.close()}>Cancelar</button>
            <button className="btn btn-primary" type="submit" id="f-save">Guardar</button>
          </div>
        </form>
      </dialog>

      {/* Confirmar eliminación */}
      <dialog
        className="modal"
        id="dlg-del"
        ref={dlgDel}
        aria-labelledby="del-title"
        style={{ width: "min(440px,calc(100% - 2rem))" }}
        onClose={(e) => {
          if (e.currentTarget.returnValue === "ok" && deleting) {
            Store.deleteProduct(deleting.id);
            toast("Producto eliminado");
          }
        }}
      >
        <form method="dialog">
          <div className="mh"><h2 className="display" id="del-title">¿Eliminar producto?</h2></div>
          <div className="mb">
            <p id="del-msg">{deleting ? `Se eliminará “${deleting.name}” del catálogo y de la tienda. Esta acción no se puede deshacer.` : ""}</p>
          </div>
          <div className="mf">
            <button className="btn btn-ghost" value="cancel">Cancelar</button>
            <button className="btn btn-danger" value="ok" id="del-ok">Eliminar</button>
          </div>
        </form>
      </dialog>
    </section>
  );
}
