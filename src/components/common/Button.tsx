import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Link } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { cn } from "@/utils/cn";

type Variant = "primary" | "secondary" | "outline" | "ghost" | "danger" | "soft";
type Size = "sm" | "md" | "lg";

const variants: Record<Variant, string> = {
  primary: "bg-forest text-white hover:bg-forest-dark shadow-[0_1px_2px_rgba(23,107,85,0.3)]",
  secondary: "bg-sage text-forest hover:bg-mint/60",
  soft: "bg-white text-ink border border-line hover:border-forest/40 hover:bg-sage/50",
  outline: "border border-forest text-forest hover:bg-sage/70",
  ghost: "text-ink hover:bg-sage/70",
  danger: "bg-danger text-white hover:bg-[#c74d4d]",
};
const sizes: Record<Size, string> = {
  sm: "h-8 px-3 text-[13px] gap-1.5",
  md: "h-10 px-4 text-sm gap-2",
  lg: "h-12 px-6 text-[15px] gap-2",
};

interface Props extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className" | "children"> {
  variant?: Variant;
  size?: Size;
  className?: string;
  children?: ReactNode;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  loading?: boolean;
  to?: string;
  href?: string;
  full?: boolean;
}

export function Button({ variant = "primary", size = "md", className, children, leftIcon, rightIcon, loading, to, href, full, disabled, ...rest }: Props) {
  const cls = cn(
    "inline-flex items-center justify-center rounded-lg font-display font-semibold tracking-[-0.005em] transition-all duration-150 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none whitespace-nowrap",
    variants[variant],
    sizes[size],
    full && "w-full",
    className
  );
  const inner = (
    <>
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : leftIcon}
      {children}
      {!loading && rightIcon}
    </>
  );
  if (to) {
    return (
      <Link to={to} className={cls} onClick={rest.onClick as never}>
        {inner}
      </Link>
    );
  }
  if (href) {
    return (
      <a href={href} target="_blank" rel="noreferrer" className={cls}>
        {inner}
      </a>
    );
  }
  return (
    <button className={cls} disabled={disabled || loading} {...rest}>
      {inner}
    </button>
  );
}
