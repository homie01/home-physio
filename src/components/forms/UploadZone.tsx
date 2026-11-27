import { useRef, useState } from "react";
import { ImagePlus, RefreshCw, Trash2, UploadCloud } from "lucide-react";
import { Button } from "@/components/common/Button";
import { cn } from "@/utils/cn";
import { toast } from "@/store/useToastStore";

export interface UploadedImage {
  url: string;
  name: string;
}

interface Props {
  label: string;
  hint: string;
  value: UploadedImage | null;
  onChange: (v: UploadedImage | null) => void;
  scanning?: boolean;
}

export function UploadZone({ label, hint, value, onChange, scanning }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);

  const handle = (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast("Please upload an image file (JPG or PNG)", "danger");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast("Image must be under 10MB", "danger");
      return;
    }
    onChange({ url: URL.createObjectURL(file), name: file.name });
  };

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <span className="font-display text-sm font-bold">{label}</span>
        {value && <span className="max-w-[160px] truncate text-xs text-muted">{value.name}</span>}
      </div>
      <input ref={input} type="file" accept="image/*" hidden onChange={(e) => { handle(e.target.files?.[0]); e.target.value = ""; }} />
      {value ? (
        <div className="relative overflow-hidden rounded-xl border border-line bg-sage">
          <img src={value.url} alt={`${label} preview`} className="aspect-[3/4] w-full object-cover" />
          {scanning && (
            <>
              <div className="absolute inset-0 bg-forest/10" />
              <div className="absolute left-0 right-0 h-0.5 bg-mint shadow-[0_0_14px_3px_rgba(185,221,200,0.9)]" style={{ animation: "scan 1.6s ease-in-out infinite alternate" }} />
            </>
          )}
          {!scanning && (
            <div className="absolute inset-x-0 bottom-0 flex gap-2 bg-gradient-to-t from-ink/70 to-transparent p-3 pt-10">
              <Button size="sm" variant="soft" leftIcon={<RefreshCw className="h-3.5 w-3.5" />} onClick={() => input.current?.click()}>Replace</Button>
              <Button size="sm" variant="soft" leftIcon={<Trash2 className="h-3.5 w-3.5" />} onClick={() => onChange(null)}>Remove</Button>
            </div>
          )}
        </div>
      ) : (
        <div
          onDragOver={(e) => { e.preventDefault(); setOver(true); }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => { e.preventDefault(); setOver(false); handle(e.dataTransfer.files?.[0]); }}
          className={cn("flex aspect-[3/4] flex-col items-center justify-center rounded-xl border-2 border-dashed px-5 text-center transition-colors", over ? "border-forest bg-sage" : "border-line bg-white")}
        >
          <span className="grid h-12 w-12 place-items-center rounded-full bg-sage text-forest">{over ? <UploadCloud className="h-6 w-6" /> : <ImagePlus className="h-6 w-6" />}</span>
          <p className="mt-4 font-display text-sm font-bold">Drag & drop your photo</p>
          <p className="mt-1 text-xs text-muted">{hint}</p>
          <Button size="sm" variant="outline" className="mt-4" onClick={() => input.current?.click()}>Browse Files</Button>
        </div>
      )}
    </div>
  );
}
