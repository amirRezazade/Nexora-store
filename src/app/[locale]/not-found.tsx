import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

/** 404 محلی‌شده — داخل layout لوکال رندر می‌شود */
export default async function LocaleNotFound() {
  const t = await getTranslations("common");

  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4 px-4 py-24 text-center">
      <p className="text-7xl font-black text-primary-text">404</p>
      <h1 className="text-2xl font-bold">{t("notFoundTitle")}</h1>
      <p className="text-text-secondary">{t("notFoundHint")}</p>
      <Link
        href="/"
        className="mt-2 inline-flex h-11 items-center rounded-full bg-primary px-6 font-bold text-primary-foreground hover:bg-primary-hover"
      >
        {t("backHome")}
      </Link>
    </div>
  );
}
