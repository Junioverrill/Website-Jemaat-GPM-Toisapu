import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Download, Eye, FileText, Share2 } from "lucide-react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { EmptyState, Reveal, Skeleton } from "@/components/common";
import { WartaCard } from "@/components/public/cards";
import { fmtDate, paragraphs } from "@/lib/format";
import { useItem, useList } from "@/lib/hooks";
import type { Warta } from "@/lib/types";
import { cn } from "@/lib/utils";

export default function WartaDetail() {
  const { id } = useParams();
  const q = useItem<Warta>("warta", id);
  const others = useList<Warta>("warta", { limit: 4 });
  const [pdfOpen, setPdfOpen] = useState(false);
  const w = q.isError ? undefined : q.data;

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Tautan warta disalin");
    } catch {
      toast.error("Gagal menyalin tautan");
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
      <Link to="/warta" className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-terracotta" data-testid="warta-back-link">
        <ArrowLeft className="size-4" /> Kembali ke Warta
      </Link>
      {q.isLoading && <Skeleton className="mt-8 h-96" />}
      {!q.isLoading && !w && <div className="mt-8"><EmptyState title="Warta tidak ditemukan" /></div>}
      {w && (
        <div className="mt-8 grid gap-10 lg:grid-cols-12">
          <article className="lg:col-span-8">
            <p className="eyebrow text-terracotta">Warta Jemaat · {fmtDate(w.tanggal)}</p>
            <h1 className="mt-3 text-4xl font-semibold leading-tight sm:text-5xl" data-testid="warta-detail-title">{w.judul}</h1>
            {w.ringkasan && <p className="mt-4 text-lg text-muted-foreground">{w.ringkasan}</p>}
            <div className="mt-6 flex flex-wrap gap-3">
              {w.pdf_url && (
                <>
                  <Button onClick={() => setPdfOpen(true)} className="h-11 rounded-full px-5" data-testid="warta-view-pdf-button">
                    <Eye className="size-4" /> Lihat PDF
                  </Button>
                  <a
                    href={w.pdf_url}
                    download={w.pdf_nama || "warta.pdf"}
                    data-testid="warta-download-pdf-link"
                    className={cn(buttonVariants({ variant: "outline" }), "h-11 rounded-full px-5")}
                  >
                    <Download className="size-4" /> Unduh PDF
                  </a>
                </>
              )}
              <Button variant="ghost" onClick={share} className="h-11 rounded-full px-5" data-testid="warta-share-button">
                <Share2 className="size-4" /> Salin Tautan
              </Button>
            </div>
            <div className="mt-10 rounded-3xl border border-border bg-white p-6 sm:p-10" data-testid="warta-detail-content">
              {w.isi ? (
                paragraphs(w.isi).map((para, i) => (
                  <Reveal key={i}>
                    <p className="mb-5 whitespace-pre-line leading-relaxed text-[#3A322B]">{para}</p>
                  </Reveal>
                ))
              ) : (
                <p className="flex items-center gap-2 text-muted-foreground"><FileText className="size-4" /> Isi warta tersedia dalam format PDF.</p>
              )}
            </div>
          </article>
          <aside className="lg:col-span-4">
            <div className="space-y-4 lg:sticky lg:top-24">
              <p className="eyebrow text-muted-foreground">Edisi Lainnya</p>
              {(others.data ?? []).filter((o) => o.id !== w.id).slice(0, 3).map((o) => (
                <WartaCard key={o.id} w={o} />
              ))}
            </div>
          </aside>
        </div>
      )}

      <Dialog open={pdfOpen} onOpenChange={setPdfOpen}>
        <DialogContent className="flex h-[88vh] max-w-5xl flex-col gap-3 p-4 sm:max-w-5xl" data-testid="warta-pdf-dialog">
          <DialogTitle className="pr-8 font-heading text-lg">{w?.judul}</DialogTitle>
          {w?.pdf_url && <iframe src={w.pdf_url} title="PDF Warta" className="w-full flex-1 rounded-xl border border-border" />}
        </DialogContent>
      </Dialog>
    </div>
  );
}
