import { useMemo, useState, type ReactNode } from "react";
import { useSearchParams } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/common";
import { AdminHeader, ConfirmDialog, FormSelect, UploadField, MultiUploadField, type Option } from "@/components/admin/fields";
import { apiDelete, apiPost, apiPut, errorMessage } from "@/lib/api";
import { useList, type Resource } from "@/lib/hooks";
import { cn } from "@/lib/utils";

type Value = string | number | string[];
export type FormValues = Record<string, Value>;

export interface FieldDef {
  name: string;
  label: string;
  type: "text" | "textarea" | "date" | "time" | "number" | "select" | "image" | "images" | "pdf";
  options?: Option[];
  numeric?: boolean;
  required?: boolean;
  placeholder?: string;
  full?: boolean;
  rows?: number;
  fileNameField?: string;
  hint?: string;
  /** Field is rendered (and validated) only when this returns true; hidden fields are cleared on save. */
  showIf?: (v: FormValues) => boolean;
}

export interface Column<T> {
  header: string;
  cell: (row: T) => ReactNode;
  className?: string;
}

interface Props<T extends { id: string }> {
  resource: Resource;
  title: string;
  description: string;
  singular: string;
  fields: FieldDef[];
  empty: FormValues;
  columns: Column<T>[];
  searchText: (row: T) => string;
  testPrefix: string;
  /** Final adjustments before save (e.g. auto-generated titles). */
  prepare?: (v: FormValues) => FormValues;
}

export default function AdminCrud<T extends { id: string }>({
  resource,
  title,
  description,
  singular,
  fields,
  empty,
  columns,
  searchText,
  testPrefix,
  prepare,
}: Props<T>) {
  const qc = useQueryClient();
  const [params, setParams] = useSearchParams();
  const list = useList<T>(resource, { limit: 500 });
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(() => params.get("new") === "1");
  const [editing, setEditing] = useState<T | null>(null);
  const [values, setValues] = useState<FormValues>(empty);
  const [toDelete, setToDelete] = useState<T | null>(null);

  const rows = useMemo(() => {
    const t = search.trim().toLowerCase();
    return (list.data ?? []).filter((r) => !t || searchText(r).toLowerCase().includes(t));
  }, [list.data, search, searchText]);

  const invalidate = () => qc.invalidateQueries({ queryKey: [resource] });

  const save = useMutation({
    mutationFn: (body: FormValues) =>
      editing ? apiPut<T>(`/${resource}/${editing.id}`, body) : apiPost<T>(`/${resource}`, body),
    onSuccess: () => {
      toast.success(editing ? `${singular} berhasil diperbarui` : `${singular} berhasil ditambahkan`);
      setOpen(false);
      invalidate();
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const remove = useMutation({
    mutationFn: (id: string) => apiDelete<void>(`/${resource}/${id}`),
    onSuccess: () => {
      toast.success(`${singular} dihapus`);
      setToDelete(null);
      invalidate();
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const openNew = () => {
    setEditing(null);
    setValues(empty);
    setOpen(true);
  };
  const openEdit = (row: T) => {
    const src = row as unknown as Record<string, unknown>;
    const v: FormValues = { ...empty };
    Object.keys(empty).forEach((k) => {
      const x = src[k];
      if (typeof x === "string" || typeof x === "number" || (Array.isArray(x) && x.every((item) => typeof item === "string"))) v[k] = x as Value;
    });
    if (resource === "berita" && Array.isArray(v.foto_urls) && v.foto_urls.length === 0 && typeof src.foto_url === "string" && src.foto_url) {
      v.foto_urls = [src.foto_url];
    }
    setEditing(row);
    setValues(v);
    setOpen(true);
  };
  const onOpenChange = (o: boolean) => {
    setOpen(o);
    if (!o && params.get("new")) {
      params.delete("new");
      setParams(params, { replace: true });
    }
  };

  const set = (k: string, v: Value) => setValues((prev) => ({ ...prev, [k]: v }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    let body: FormValues = { ...values };
    fields.forEach((f) => {
      if (f.showIf && !f.showIf(values)) body[f.name] = typeof empty[f.name] === "number" ? empty[f.name] : "";
    });
    if (prepare) body = prepare(body);
    const missing = fields.find(
      (f) => f.required && (!f.showIf || f.showIf(values)) && String(body[f.name] ?? "").trim() === "",
    );
    if (missing) {
      toast.error(`${missing.label} wajib diisi`);
      return;
    }
    save.mutate(body);
  };

  return (
    <div className="space-y-6">
      <AdminHeader
        title={title}
        description={description}
        action={
          <Button onClick={openNew} className="h-11 rounded-xl px-5" data-testid={`${testPrefix}-add-button`}>
            <Plus className="size-4" /> Tambah {singular}
          </Button>
        }
      />

      <div className="rounded-2xl border border-border bg-white">
        <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative sm:w-80">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari…"
              className="h-10 pl-9"
              data-testid={`${testPrefix}-search-input`}
            />
          </div>
          <p className="text-sm text-muted-foreground" data-testid={`${testPrefix}-count`}>
            {rows.length} data
          </p>
        </div>
        {list.isLoading ? (
          <div className="space-y-2 p-4">
            {[0, 1, 2].map((i) => <Skeleton key={i} className="h-12" />)}
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                {columns.map((c) => (
                  <TableHead key={c.header} className={c.className}>{c.header}</TableHead>
                ))}
                <TableHead className="w-28 text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody data-testid={`${testPrefix}-table`}>
              {rows.length === 0 && (
                <TableRow>
                  <TableCell colSpan={columns.length + 1} className="py-10 text-center text-muted-foreground">
                    {list.isError ? "Gagal memuat data" : "Belum ada data"}
                  </TableCell>
                </TableRow>
              )}
              {rows.map((r) => (
                <TableRow key={r.id} data-testid={`${testPrefix}-row-${r.id}`} className="transition-colors hover:bg-[#F5EFE6]">
                  {columns.map((c) => (
                    <TableCell key={c.header} className={c.className}>{c.cell(r)}</TableCell>
                  ))}
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button size="icon-sm" variant="ghost" onClick={() => openEdit(r)} data-testid={`${testPrefix}-edit-${r.id}`} aria-label="Ubah">
                        <Pencil className="size-4" />
                      </Button>
                      <Button
                        size="icon-sm"
                        variant="ghost"
                        className="text-destructive hover:text-destructive"
                        onClick={() => setToDelete(r)}
                        data-testid={`${testPrefix}-delete-${r.id}`}
                        aria-label="Hapus"
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl" data-testid={`${testPrefix}-form-dialog`}>
          <DialogHeader>
            <DialogTitle className="font-heading text-xl">{editing ? `Ubah ${singular}` : `Tambah ${singular}`}</DialogTitle>
          </DialogHeader>
          <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2" data-testid={`${testPrefix}-form`}>
            {fields.filter((f) => !f.showIf || f.showIf(values)).map((f) => {
              const id = `${testPrefix}-field-${f.name}`;
              const v = values[f.name] ?? "";
              const full = f.full || f.type === "textarea" || f.type === "image" || f.type === "images" || f.type === "pdf";
              return (
                <div key={f.name} className={cn("space-y-1.5", full && "sm:col-span-2")}>
                  <Label htmlFor={id}>
                    {f.label} {f.required && <span className="text-destructive">*</span>}
                  </Label>
                  {f.type === "textarea" ? (
                    <Textarea id={id} data-testid={id} rows={f.rows ?? 3} value={String(v)} placeholder={f.placeholder}
                      onChange={(e) => set(f.name, e.target.value)} />
                  ) : f.type === "select" ? (
                    <FormSelect testId={id} value={String(v)} options={f.options ?? []}
                      onChange={(x) => set(f.name, f.numeric ? Number(x) : x)} />
                  ) : f.type === "images" ? (
                    <MultiUploadField
                      value={Array.isArray(v) ? v : []}
                      testId={id}
                      onChange={(urls) => set(f.name, urls)}
                    />
                  ) : f.type === "image" || f.type === "pdf" ? (
                    <UploadField
                      kind={f.type}
                      testId={id}
                      value={String(v)}
                      fileName={f.fileNameField ? String(values[f.fileNameField] ?? "") : undefined}
                      onChange={(url, name) => {
                        set(f.name, url);
                        if (f.fileNameField) set(f.fileNameField, name);
                      }}
                    />
                  ) : (
                    <Input id={id} data-testid={id} type={f.type} value={String(v)} placeholder={f.placeholder}
                      onChange={(e) => set(f.name, f.type === "number" ? Number(e.target.value) : e.target.value)} />
                  )}
                  {f.hint && <p className="text-xs text-muted-foreground">{f.hint}</p>}
                </div>
              );
            })}
            <DialogFooter className="sm:col-span-2">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)} data-testid={`${testPrefix}-cancel-button`}>
                Batal
              </Button>
              <Button type="submit" disabled={save.isPending} data-testid={`${testPrefix}-save-button`}>
                {save.isPending && <Loader2 className="size-4 animate-spin" />} Simpan
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!toDelete}
        onOpenChange={(o) => !o && setToDelete(null)}
        title={`Hapus ${singular}?`}
        description="Data yang dihapus tidak dapat dikembalikan."
        loading={remove.isPending}
        onConfirm={() => toDelete && remove.mutate(toDelete.id)}
      />
    </div>
  );
}
