import { useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { FileText, ImagePlus, Loader2, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { apiUpload, errorMessage } from "@/lib/api";
import type { FileOut } from "@/lib/types";

export interface Option {
  value: string;
  label: string;
}

export function FormSelect({
  value,
  onChange,
  options,
  placeholder = "Pilih…",
  testId,
}: {
  value: string;
  onChange: (v: string) => void;
  options: Option[];
  placeholder?: string;
  testId: string;
}) {
  const labels = Object.fromEntries(options.map((o) => [o.value, o.label]));
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="h-10 w-full bg-white" data-testid={testId}>
        <SelectValue>{(v) => (v ? (labels[v as string] ?? (v as string)) : placeholder)}</SelectValue>
      </SelectTrigger>
      <SelectContent>
        {options.map((o) => (
          <SelectItem key={o.value || "__all"} value={o.value} data-testid={`${testId}-option-${o.value || "all"}`}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function UploadField({
  kind,
  value,
  fileName,
  onChange,
  testId,
}: {
  kind: "image" | "pdf";
  value: string;
  fileName?: string;
  onChange: (url: string, filename: string) => void;
  testId: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const upload = useMutation({
    mutationFn: (file: File) => apiUpload<FileOut>("/files", file),
    onSuccess: (res) => {
      onChange(res.url, res.filename);
      toast.success(kind === "image" ? "Foto berhasil diunggah" : "PDF berhasil diunggah");
    },
    onError: (e) => toast.error(errorMessage(e, "Gagal mengunggah file")),
  });

  return (
    <div className="space-y-3" data-testid={testId}>
      <input
        ref={inputRef}
        type="file"
        accept={kind === "image" ? "image/jpeg,image/png,image/webp,image/gif" : "application/pdf"}
        className="hidden"
        data-testid={`${testId}-input`}
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) upload.mutate(f);
          e.target.value = "";
        }}
      />
      {value && kind === "image" && (
        <div className="relative w-fit">
          <img src={value} alt="Pratinjau" className="h-32 w-44 rounded-xl border border-border object-cover" data-testid={`${testId}-preview`} />
          <button
            type="button"
            onClick={() => onChange("", "")}
            className="absolute -right-2 -top-2 flex size-7 items-center justify-center rounded-full bg-ink text-white"
            data-testid={`${testId}-clear`}
            aria-label="Hapus foto"
          >
            <X className="size-3.5" />
          </button>
        </div>
      )}
      {value && kind === "pdf" && (
        <div className="flex items-center gap-3 rounded-xl border border-border bg-sand/50 px-3 py-2 text-sm">
          <FileText className="size-4 text-terracotta" />
          <a href={value} target="_blank" rel="noreferrer" className="flex-1 truncate font-medium hover:underline" data-testid={`${testId}-preview`}>
            {fileName || "Lampiran PDF"}
          </a>
          <button type="button" onClick={() => onChange("", "")} data-testid={`${testId}-clear`} aria-label="Hapus PDF">
            <X className="size-4" />
          </button>
        </div>
      )}
      <Button
        type="button"
        variant="outline"
        onClick={() => inputRef.current?.click()}
        disabled={upload.isPending}
        data-testid={`${testId}-button`}
      >
        {upload.isPending ? (
          <Loader2 className="size-4 animate-spin" />
        ) : kind === "image" ? (
          <ImagePlus className="size-4" />
        ) : (
          <Upload className="size-4" />
        )}
        {value ? "Ganti file" : kind === "image" ? "Unggah foto" : "Unggah PDF"}
      </Button>
      <p className="text-xs text-muted-foreground">{kind === "image" ? "JPG, PNG, WEBP · maks. 10 MB" : "PDF · maks. 10 MB"}</p>
    </div>
  );
}

export function MultiUploadField({
  value,
  onChange,
  testId,
}: {
  value: string[];
  onChange: (urls: string[]) => void;
  testId: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handleFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploading(true);
    const selected = Array.from(files);
    const results = await Promise.allSettled(selected.map((file) => apiUpload<FileOut>("/files", file)));
    const uploaded = results.filter((r): r is PromiseFulfilledResult<FileOut> => r.status === "fulfilled").map((r) => r.value.url);
    const failed = results.length - uploaded.length;
    if (uploaded.length) {
      onChange([...value, ...uploaded]);
      toast.success(`${uploaded.length} foto berhasil diunggah`);
    }
    if (failed) toast.error(`${failed} foto gagal diunggah`);
    setUploading(false);
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div className="space-y-3" data-testid={testId}>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        multiple
        className="hidden"
        data-testid={`${testId}-input`}
        onChange={(e) => void handleFiles(e.target.files)}
      />
      {value.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {value.map((url, index) => (
            <div key={`${url}-${index}`} className="relative">
              <img src={url} alt={`Foto berita ${index + 1}`} className="h-28 w-full rounded-xl border border-border object-cover" />
              <button
                type="button"
                onClick={() => onChange(value.filter((_, i) => i !== index))}
                className="absolute -right-2 -top-2 flex size-7 items-center justify-center rounded-full bg-ink text-white"
                aria-label={`Hapus foto ${index + 1}`}
                data-testid={`${testId}-remove-${index}`}
              >
                <X className="size-3.5" />
              </button>
              {index === 0 && <span className="absolute bottom-2 left-2 rounded bg-black/65 px-2 py-0.5 text-[10px] text-white">Sampul</span>}
            </div>
          ))}
        </div>
      )}
      <Button type="button" variant="outline" onClick={() => inputRef.current?.click()} disabled={uploading} data-testid={`${testId}-button`}>
        {uploading ? <Loader2 className="size-4 animate-spin" /> : <ImagePlus className="size-4" />}
        {uploading ? "Mengunggah foto…" : "Pilih beberapa foto"}
      </Button>
      <p className="text-xs text-muted-foreground">Pilih satu atau beberapa foto sekaligus. JPG, PNG, WEBP, GIF · maksimal 10 MB per foto. Foto pertama menjadi sampul.</p>
    </div>
  );
}

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  onConfirm,
  loading,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  title: string;
  description: string;
  onConfirm: () => void;
  loading?: boolean;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent data-testid="confirm-dialog">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} data-testid="confirm-cancel-button">
            Batal
          </Button>
          <Button variant="destructive" onClick={onConfirm} disabled={loading} data-testid="confirm-delete-button">
            {loading && <Loader2 className="size-4 animate-spin" />} Hapus
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function AdminHeader({ title, description, action }: { title: string; description?: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-3xl font-semibold" data-testid="admin-page-title">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
      {action}
    </div>
  );
}
