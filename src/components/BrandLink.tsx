import Link from "next/link";
import { BrandMark, BrandWordmark } from "@/components/BrandMark";

export function BrandLink({
  href = "/",
  className,
  markSize = 24,
  wordmarkClassName,
}: {
  href?: string;
  className?: string;
  markSize?: number;
  /** Lets a tight header hide the name on the narrowest phones and keep only the mark. */
  wordmarkClassName?: string;
}) {
  return (
    <Link
      href={href}
      className={className ?? "flex shrink-0 items-center gap-1.5 text-ink"}
    >
      <BrandMark size={markSize} />
      <BrandWordmark className={wordmarkClassName} />
    </Link>
  );
}
