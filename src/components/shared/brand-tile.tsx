import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { CAROUSEL_IMAGE_SIZES } from "./carousel-tokens";

export interface BrandTileProps {
  slug: string;
  /** فقط برای alt تصویر؛ داخل تایل متنی نمایش داده نمیشود. */
  name: string;
  logoUrl: string;
  imageSizes?: string;
}

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2";

/** تایل برند داخل اسلایدر —صفحهٔ اصلی و صفحهٔ دستهها از همان استفاده میکنند. */
export function BrandTile({ slug, name, logoUrl, imageSizes = CAROUSEL_IMAGE_SIZES.brand }: BrandTileProps) {
  return (
    <Link
      href={`/brands/${encodeURIComponent(slug)}`}
      prefetch={false}
      className={`group block rounded-xl bg-surface border border-border/60 ${focusRing}`}
    >
      <div className="relative flex h-[65px] items-center justify-center">
        <Image
          src={logoUrl}
          alt={name}
          fill
          sizes={imageSizes}
          className="object-contain transition-opacity duration-300 group-hover:opacity-80"
          draggable={false}
        />
      </div>
    </Link>
  );
}
