
interface ProductThumbProps {
  name: string;
  imageUrl?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZES = {
  sm: "h-9 w-9 rounded-lg text-[11px]",
  md: "h-11 w-11 rounded-xl text-xs",
  lg: "h-20 w-20 rounded-2xl text-lg",
};

export function ProductThumb({ name, imageUrl, size = "md", className }: ProductThumbProps) {
  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  if (imageUrl) {
    return (
      <img
        src={imageUrl}
        alt={name}
        className={`${SIZES[size]} shrink-0 object-cover ${className ?? ""}`}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center bg-gradient-to-br from-brand-100 via-brand-50 to-accent-100 font-semibold text-brand-700 ${SIZES[size]} ${className ?? ""}`}
    >
      {initials}
    </span>
  );
}
