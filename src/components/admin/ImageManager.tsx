"use client";

import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ImagePlus, RefreshCw, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { ProductImage } from "@/lib/data/types";
import { imageKey, uploadImage, validateImage } from "@/lib/storage/r2";
import { uid } from "@/lib/data/store";
import { cn } from "@/lib/utils";

interface Props { images: ProductImage[]; onChange: (imgs: ProductImage[]) => void; productId: string; weave: string; slug: string; }

export function ImageManager({ images, onChange, productId, weave, slug }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const replaceInput = useRef<HTMLInputElement>(null);
  const [replaceId, setReplaceId] = useState<string | null>(null);
  const [drag, setDrag] = useState(false);
  const [progress, setProgress] = useState<Record<string, { name: string; p: number }>>({});
  const sorted = [...images].sort((a, b) => a.sortOrder - b.sortOrder);

  const normalise = (list: ProductImage[]) => {
    const hasPrimary = list.some((i) => i.isPrimary);
    return list.map((img, i) => ({ ...img, sortOrder: i, isPrimary: hasPrimary ? img.isPrimary : i === 0, filePath: imageKey(weave, slug, i) }));
  };

  async function addFiles(files: FileList | File[]) {
    let next = [...sorted];
    for (const f of Array.from(files)) {
      const err = validateImage(f); if (err) { toast.error(err); continue; }
      const tmp = uid("up");
      setProgress((s) => ({ ...s, [tmp]: { name: f.name, p: 0 } }));
      const { url, key } = await uploadImage(f, imageKey(weave, slug, next.length), (p) => setProgress((s) => ({ ...s, [tmp]: { name: f.name, p } })));
      next = [...next, {
        fileId: uid("img"), url, filePath: key, fileName: key.split("/").pop() ?? f.name, altText: "",
        width: null, height: null, fileSize: f.size, sortOrder: next.length, isPrimary: next.length === 0,
      }];
      onChange(normalise(next));
      setProgress((s) => { const c = { ...s }; delete c[tmp]; return c; });
    }
  }

  async function replace(file: File) {
    if (!replaceId) return; const err = validateImage(file); if (err) return toast.error(err);
    const target = sorted.find((i) => i.fileId === replaceId)!;
    const { url } = await uploadImage(file, target.filePath, () => {});
    onChange(sorted.map((i) => (i.fileId === replaceId ? { ...i, url, fileSize: file.size } : i)));
    setReplaceId(null); toast.success("Image replaced");
  }

  const move = (idx: number, dir: -1 | 1) => {
    const j = idx + dir; if (j < 0 || j >= sorted.length) return;
    const c = [...sorted]; [c[idx], c[j]] = [c[j], c[idx]]; onChange(normalise(c));
  };

  return (
    <div className="space-y-4">
      <div
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); addFiles(e.dataTransfer.files); }}
        onClick={() => input.current?.click()}
        className={cn("flex cursor-pointer flex-col items-center justify-center rounded-md border border-dashed border-khaki/60 bg-cream/50 px-6 py-10 text-center transition-colors hover:bg-cream", drag && "border-caramel bg-accent")}>
        <ImagePlus className="mb-2 size-7 text-khaki" strokeWidth={1.4} />
        <div className="text-sm font-semibold text-coffee">Drop images here or click to upload</div>
        <div className="mt-1 text-xs text-muted-foreground">JPG, PNG, WebP or AVIF · up to 10MB each · multiple allowed</div>
        <input ref={input} type="file" multiple accept="image/jpeg,image/png,image/webp,image/avif" hidden onChange={(e) => e.target.files && addFiles(e.target.files)} />
        <input ref={replaceInput} type="file" accept="image/jpeg,image/png,image/webp,image/avif" hidden onChange={(e) => e.target.files?.[0] && replace(e.target.files[0])} />
      </div>
      {Object.entries(progress).map(([k, v]) => (
        <div key={k} className="text-xs">
          <div className="mb-1 flex justify-between text-muted-foreground"><span>{v.name}</span><span>{v.p}%</span></div>
          <div className="h-1 overflow-hidden rounded bg-muted"><div className="h-full bg-caramel transition-all" style={{ width: `${v.p}%` }} /></div>
        </div>
      ))}
      {sorted.length > 0 && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {sorted.map((img, i) => (
            <div key={img.fileId} className={cn("group overflow-hidden rounded-md border bg-card", img.isPrimary ? "border-caramel" : "border-border")}>
              <div className="relative aspect-[4/5] bg-muted">
                <img src={img.url} alt={img.altText || "Product image"} className="size-full object-cover" />
                {img.isPrimary && <span className="absolute left-2 top-2 rounded-sm bg-caramel px-1.5 py-0.5 text-[0.6rem] font-bold uppercase tracking-wider text-primary-foreground">Primary</span>}
                <div className="absolute inset-x-0 bottom-0 flex justify-between bg-background/90 p-1 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100">
                  <div className="flex">
                    <IconBtn label="Move left" onClick={() => move(i, -1)}><ArrowLeft /></IconBtn>
                    <IconBtn label="Move right" onClick={() => move(i, 1)}><ArrowRight /></IconBtn>
                  </div>
                  <div className="flex">
                    <IconBtn label="Set primary" onClick={() => onChange(sorted.map((x) => ({ ...x, isPrimary: x.fileId === img.fileId })))}><Star /></IconBtn>
                    <IconBtn label="Replace" onClick={() => { setReplaceId(img.fileId); replaceInput.current?.click(); }}><RefreshCw /></IconBtn>
                    <IconBtn label="Delete" onClick={() => onChange(normalise(sorted.filter((x) => x.fileId !== img.fileId)))}><Trash2 /></IconBtn>
                  </div>
                </div>
              </div>
              <input value={img.altText} placeholder="Alt text" onChange={(e) => onChange(sorted.map((x) => (x.fileId === img.fileId ? { ...x, altText: e.target.value } : x)))}
                className="w-full border-t border-border bg-transparent px-2 py-1.5 text-xs focus:outline-none" />
              <div className="truncate px-2 pb-1.5 font-mono text-[0.6rem] text-muted-foreground" title={img.filePath}>{img.filePath}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function IconBtn({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return <button type="button" aria-label={label} title={label} onClick={onClick} className="rounded p-1.5 text-coffee hover:bg-accent [&_svg]:size-3.5">{children}</button>;
}
