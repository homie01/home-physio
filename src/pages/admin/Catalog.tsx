import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { ImagePlus, Pencil, Plus, Tag, Trash2 } from "lucide-react";
import { Badge, EmptyState, Photo, Toggle } from "@/components/common/ui";
import { Button } from "@/components/common/Button";
import { Modal } from "@/components/common/Overlay";
import { SelectField, TextAreaField, TextField } from "@/components/forms/Fields";
import { AdminTitle, Card, IconBtn, TableWrap, Td, Th, rowCls } from "@/components/admin/AdminUI";
import { useDataStore } from "@/store/useDataStore";
import { toast } from "@/store/useToastStore";
import { inr } from "@/utils/format";
import type { Coupon, PackagePlan, Service } from "@/types";

export function Confirm({ open, title, text, onClose, onConfirm, action = "Delete" }: { open: boolean; title: string; text: string; onClose: () => void; onConfirm: () => void; action?: string }) {
  return (
    <Modal open={open} onClose={onClose} size="sm" title={title} footer={<><Button variant="soft" onClick={onClose}>Cancel</Button><Button variant="danger" onClick={() => { onConfirm(); onClose(); }}>{action}</Button></>}>
      <p className="text-sm text-muted">{text}</p>
    </Modal>
  );
}

/* ---------------- Services ---------------- */
interface SvcForm { title: string; short: string; price: number; duration: number }

export function AdminServices() {
  const { services, upsertService, deleteService, toggleService } = useDataStore();
  const [editing, setEditing] = useState<Service | "new" | null>(null);
  const [del, setDel] = useState<Service | null>(null);
  const [img, setImg] = useState<string | null>(null);
  const file = useRef<HTMLInputElement>(null);
  const { register, handleSubmit, reset, formState: { errors } } = useForm<SvcForm>();

  const open = (s: Service | "new") => {
    setEditing(s);
    setImg(s === "new" ? null : s.image);
    reset(s === "new" ? { title: "", short: "", price: 900, duration: 60 } : { title: s.title, short: s.short, price: s.price, duration: s.duration });
  };
  const save = handleSubmit((v) => {
    const base = editing === "new" || !editing ? null : editing;
    upsertService({ id: base?.id ?? "s" + Date.now(), title: v.title, short: v.short, description: base?.description ?? v.short, price: Number(v.price), duration: Number(v.duration), image: img ?? "", enabled: base?.enabled ?? true });
    toast(base ? "Service updated" : "Service added");
    setEditing(null);
  });

  return (
    <div>
      <AdminTitle title="Services" subtitle="Manage treatment categories, pricing and availability." action={<Button leftIcon={<Plus className="h-4 w-4" />} onClick={() => open("new")}>Add Service</Button>} />
      <Card flush>
        {services.length === 0 ? <div className="p-6"><EmptyState icon={<Tag className="h-5 w-5" />} title="No services yet" action={<Button onClick={() => open("new")}>Add Service</Button>} /></div> : (
          <TableWrap minWidth={760}>
            <thead><tr><Th label="Service" /><Th label="Price" /><Th label="Duration" /><Th label="Status" /><Th label="Actions" /></tr></thead>
            <tbody>
              {services.map((s) => (
                <tr key={s.id} className={rowCls}>
                  <Td><div className="flex items-center gap-3"><Photo src={s.image} alt={s.title} className="h-11 w-14 shrink-0 rounded-md" /><div><div className="font-semibold">{s.title}</div><div className="line-clamp-1 max-w-xs text-xs text-muted">{s.short}</div></div></div></Td>
                  <Td className="num">{inr(s.price)}</Td>
                  <Td className="num">{s.duration} min</Td>
                  <Td><div className="flex items-center gap-2"><Toggle checked={s.enabled} onChange={() => { toggleService(s.id); toast(`${s.title} ${s.enabled ? "disabled" : "enabled"}`, "info"); }} label={`Toggle ${s.title}`} /><span className="text-xs text-muted">{s.enabled ? "Enabled" : "Disabled"}</span></div></Td>
                  <Td><div className="flex gap-1.5"><IconBtn label="Edit" onClick={() => open(s)}><Pencil className="h-4 w-4" /></IconBtn><IconBtn label="Delete" tone="danger" onClick={() => setDel(s)}><Trash2 className="h-4 w-4" /></IconBtn></div></Td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
        )}
      </Card>
      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing === "new" ? "Add service" : "Edit service"} footer={<><Button variant="soft" onClick={() => setEditing(null)}>Cancel</Button><Button onClick={save}>{editing === "new" ? "Add service" : "Save changes"}</Button></>}>
        <form onSubmit={save} className="space-y-4">
          <TextField label="Service name" error={errors.title?.message} {...register("title", { required: "Name is required" })} />
          <TextAreaField label="Short description" rows={3} error={errors.short?.message} {...register("short", { required: "Description is required" })} />
          <div className="grid grid-cols-2 gap-4">
            <TextField label="Price (₹)" type="number" error={errors.price?.message} {...register("price", { required: "Required", min: { value: 100, message: "Min ₹100" } })} />
            <TextField label="Duration (min)" type="number" error={errors.duration?.message} {...register("duration", { required: "Required", min: { value: 15, message: "Min 15" } })} />
          </div>
          <div>
            <span className="mb-1.5 block text-[13px] font-semibold">Service image</span>
            <input ref={file} type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) setImg(URL.createObjectURL(f)); }} />
            <div className="flex items-center gap-4">
              <Photo src={img ?? ""} alt="Service preview" className="grid h-20 w-28 place-items-center rounded-lg border border-line" />
              <Button type="button" variant="soft" leftIcon={<ImagePlus className="h-4 w-4" />} onClick={() => file.current?.click()}>{img ? "Replace image" : "Upload image"}</Button>
            </div>
          </div>
        </form>
      </Modal>
      <Confirm open={!!del} onClose={() => setDel(null)} title="Delete service?" text={`“${del?.title}” will be removed from the booking flow. This can’t be undone.`} onConfirm={() => { if (del) { deleteService(del.id); toast("Service deleted", "warning"); } }} />
    </div>
  );
}

/* ---------------- Packages ---------------- */
interface PkgForm { name: string; sessions: number; price: number; discount: number; validityDays: number; description: string; kind: "standard" | "custom" }

export function AdminPackages() {
  const { packages, upsertPackage, deletePackage, togglePackage } = useDataStore();
  const [editing, setEditing] = useState<PackagePlan | "new" | null>(null);
  const [del, setDel] = useState<PackagePlan | null>(null);
  const { register, handleSubmit, reset, formState: { errors } } = useForm<PkgForm>();

  const open = (p: PackagePlan | "new") => {
    setEditing(p);
    reset(p === "new" ? { name: "", sessions: 5, price: 4500, discount: 5, validityDays: 60, description: "", kind: "standard" } : { ...p, kind: p.custom ? "custom" : "standard" });
  };
  const save = handleSubmit((v) => {
    const base = editing === "new" || !editing ? null : editing;
    upsertPackage({ id: base?.id ?? "pk" + Date.now(), name: v.name, sessions: Number(v.sessions), price: Number(v.price), discount: Number(v.discount), validityDays: Number(v.validityDays), description: v.description, enabled: base?.enabled ?? true, custom: v.kind === "custom" });
    toast(base ? "Package updated" : "Package created");
    setEditing(null);
  });

  const Group = ({ title, list }: { title: string; list: PackagePlan[] }) => (
    <div className="mb-8">
      <h2 className="mb-3 text-[15px]">{title}</h2>
      {list.length === 0 ? <p className="text-sm text-muted">No packages in this group.</p> : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {list.map((p) => (
            <div key={p.id} className={`flex flex-col rounded-xl border bg-white p-5 shadow-soft ${p.enabled ? "border-line" : "border-line opacity-60"}`}>
              <div className="flex items-start justify-between gap-3"><div><h3 className="text-base">{p.name}</h3><p className="mt-1 text-xs text-muted">{p.description}</p></div><Toggle checked={p.enabled} onChange={() => togglePackage(p.id)} label={`Toggle ${p.name}`} /></div>
              <div className="mt-5 flex items-baseline gap-2"><span className="num text-[30px] leading-none">{inr(p.price)}</span><Badge tone="mint">{p.discount}% off</Badge></div>
              <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-line pt-4 text-sm"><div><dt className="text-xs text-muted">Included sessions</dt><dd className="num">{p.sessions}</dd></div><div><dt className="text-xs text-muted">Validity</dt><dd className="num">{p.validityDays} days</dd></div></dl>
              <div className="mt-4 flex gap-2"><Button size="sm" variant="soft" leftIcon={<Pencil className="h-3.5 w-3.5" />} onClick={() => open(p)}>Edit</Button><Button size="sm" variant="ghost" leftIcon={<Trash2 className="h-3.5 w-3.5" />} onClick={() => setDel(p)}>Delete</Button></div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div>
      <AdminTitle title="Packages" subtitle="Multi-session bundles and custom rehabilitation plans." action={<Button leftIcon={<Plus className="h-4 w-4" />} onClick={() => open("new")}>New Package</Button>} />
      <Group title="Standard packages (5 & 10 sessions)" list={packages.filter((p) => !p.custom)} />
      <Group title="Custom rehabilitation packages" list={packages.filter((p) => p.custom)} />
      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing === "new" ? "New package" : "Edit package"} footer={<><Button variant="soft" onClick={() => setEditing(null)}>Cancel</Button><Button onClick={save}>Save package</Button></>}>
        <form onSubmit={save} className="space-y-4">
          <TextField label="Package name" error={errors.name?.message} {...register("name", { required: "Name is required" })} />
          <div className="grid grid-cols-2 gap-4">
            <TextField label="Sessions" type="number" error={errors.sessions?.message} {...register("sessions", { required: "Required", min: { value: 1, message: "Min 1" } })} />
            <TextField label="Price (₹)" type="number" error={errors.price?.message} {...register("price", { required: "Required", min: { value: 100, message: "Min ₹100" } })} />
            <TextField label="Discount (%)" type="number" error={errors.discount?.message} {...register("discount", { required: "Required", min: 0, max: { value: 60, message: "Max 60%" } })} />
            <TextField label="Validity (days)" type="number" error={errors.validityDays?.message} {...register("validityDays", { required: "Required", min: { value: 7, message: "Min 7" } })} />
          </div>
          <SelectField label="Type" {...register("kind")}><option value="standard">Standard</option><option value="custom">Custom rehabilitation</option></SelectField>
          <TextAreaField label="Description" rows={3} {...register("description")} />
        </form>
      </Modal>
      <Confirm open={!!del} onClose={() => setDel(null)} title="Delete package?" text={`“${del?.name}” will no longer be offered to patients.`} onConfirm={() => { if (del) { deletePackage(del.id); toast("Package deleted", "warning"); } }} />
    </div>
  );
}

/* ---------------- Coupons ---------------- */
interface CpnForm { code: string; description: string; discount: string; limit: number; expiry: string }

export function AdminCoupons() {
  const { coupons, upsertCoupon, toggleCoupon, deleteCoupon } = useDataStore();
  const [open, setOpen] = useState(false);
  const [del, setDel] = useState<Coupon | null>(null);
  const { register, handleSubmit, reset, formState: { errors } } = useForm<CpnForm>({ defaultValues: { code: "", description: "", discount: "10%", limit: 500, expiry: "" } });
  const save = handleSubmit((v) => {
    upsertCoupon({ id: "c" + Date.now(), code: v.code.toUpperCase(), description: v.description, discount: v.discount, uses: 0, limit: Number(v.limit), expiry: v.expiry, enabled: true });
    toast(`Coupon ${v.code.toUpperCase()} created`);
    reset();
    setOpen(false);
  });
  return (
    <div>
      <AdminTitle title="Coupons" subtitle="Promotional codes and discount campaigns." action={<Button leftIcon={<Plus className="h-4 w-4" />} onClick={() => setOpen(true)}>Create Coupon</Button>} />
      <Card flush>
        <TableWrap minWidth={800}>
          <thead><tr><Th label="Code" /><Th label="Description" /><Th label="Discount" /><Th label="Usage" /><Th label="Expiry" /><Th label="Active" /><Th label="" /></tr></thead>
          <tbody>
            {coupons.map((c) => (
              <tr key={c.id} className={rowCls}>
                <Td><span className="num rounded bg-sage px-2 py-1 text-forest">{c.code}</span></Td>
                <Td className="text-muted">{c.description}</Td>
                <Td className="num">{c.discount}</Td>
                <Td><div className="w-32"><div className="num text-xs">{c.uses}/{c.limit}</div><div className="mt-1 h-1.5 rounded-full bg-sage"><div className="h-full rounded-full bg-forest" style={{ width: `${Math.min(100, (c.uses / c.limit) * 100)}%` }} /></div></div></Td>
                <Td>{c.expiry}</Td>
                <Td><Toggle checked={c.enabled} onChange={() => toggleCoupon(c.id)} label={`Toggle ${c.code}`} /></Td>
                <Td><IconBtn label="Delete" tone="danger" onClick={() => setDel(c)}><Trash2 className="h-4 w-4" /></IconBtn></Td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
      </Card>
      <Modal open={open} onClose={() => setOpen(false)} title="Create coupon" footer={<><Button variant="soft" onClick={() => setOpen(false)}>Cancel</Button><Button onClick={save}>Create</Button></>}>
        <form onSubmit={save} className="space-y-4">
          <TextField label="Code" placeholder="SUMMER20" error={errors.code?.message} {...register("code", { required: "Code is required", pattern: { value: /^[A-Za-z0-9]{4,12}$/, message: "4–12 letters or numbers" } })} />
          <TextField label="Description" error={errors.description?.message} {...register("description", { required: "Required" })} />
          <div className="grid grid-cols-3 gap-4"><TextField label="Discount" {...register("discount", { required: "Required" })} error={errors.discount?.message} /><TextField label="Usage limit" type="number" {...register("limit", { required: "Required", min: 1 })} /><TextField label="Expiry" placeholder="31 Dec 2025" error={errors.expiry?.message} {...register("expiry", { required: "Required" })} /></div>
        </form>
      </Modal>
      <Confirm open={!!del} onClose={() => setDel(null)} title="Delete coupon?" text={`Code ${del?.code} will stop working immediately.`} onConfirm={() => { if (del) { deleteCoupon(del.id); toast("Coupon deleted", "warning"); } }} />
    </div>
  );
}
