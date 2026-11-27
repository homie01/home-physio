import { forwardRef, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { Search } from "lucide-react";
import { cn } from "@/utils/cn";

const base =
  "w-full rounded-lg border bg-white px-3.5 text-sm text-ink placeholder:text-muted/70 transition-colors focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/15 disabled:bg-canvas disabled:text-muted";

export function FieldShell({ label, error, hint, children, className }: { label?: string; error?: string; hint?: string; children: ReactNode; className?: string }) {
  return (
    <label className={cn("block", className)}>
      {label && <span className="mb-1.5 block text-[13px] font-semibold text-ink">{label}</span>}
      {children}
      {error ? <span className="mt-1 block text-xs text-danger">{error}</span> : hint ? <span className="mt-1 block text-xs text-muted">{hint}</span> : null}
    </label>
  );
}

interface TextProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  wrapperClassName?: string;
}

export const TextField = forwardRef<HTMLInputElement, TextProps>(function TextField({ label, error, hint, className, wrapperClassName, ...rest }, ref) {
  return (
    <FieldShell label={label} error={error} hint={hint} className={wrapperClassName}>
      <input ref={ref} className={cn(base, "h-10", error ? "border-danger" : "border-line", className)} {...rest} />
    </FieldShell>
  );
});

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  wrapperClassName?: string;
}

export const SelectField = forwardRef<HTMLSelectElement, SelectProps>(function SelectField({ label, error, className, wrapperClassName, children, ...rest }, ref) {
  return (
    <FieldShell label={label} error={error} className={wrapperClassName}>
      <select ref={ref} className={cn(base, "h-10 pr-8", error ? "border-danger" : "border-line", className)} {...rest}>
        {children}
      </select>
    </FieldShell>
  );
});

interface AreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  wrapperClassName?: string;
}

export const TextAreaField = forwardRef<HTMLTextAreaElement, AreaProps>(function TextAreaField({ label, error, className, wrapperClassName, ...rest }, ref) {
  return (
    <FieldShell label={label} error={error} className={wrapperClassName}>
      <textarea ref={ref} className={cn(base, "min-h-[96px] py-2.5", error ? "border-danger" : "border-line", className)} {...rest} />
    </FieldShell>
  );
});

export function SearchInput({ value, onChange, placeholder = "Search…", className }: { value: string; onChange: (v: string) => void; placeholder?: string; className?: string }) {
  return (
    <div className={cn("relative", className)}>
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className={cn(base, "h-10 border-line pl-9")} />
    </div>
  );
}
