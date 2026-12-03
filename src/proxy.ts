import { NextResponse, type NextRequest } from "next/server";
import createIntlMiddleware from "next-intl/middleware";
import { routing } from "@/i18n/routing";
import { updateSession } from "@/lib/supabase/proxy";

const intlMiddleware = createIntlMiddleware(routing);

type Exists = boolean | null;

/**
 * آیا RPC برای این slug جواب غیر-null دارد؟
 * `null` یعنی «نمی‌دانیم» (خطای شبکه/HTTP/JSON)، نه «ناموجود».
 */
async function rpcHasResult(path: string, body: Record<string, unknown>): Promise<Exists> {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}${path}`, {
      method: "POST",
      headers: {
        apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
        Authorization: `Bearer ${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? ""}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
      cache: "no-store",
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) return null;
    return (await res.json()) !== null;
  } catch {
    return null;
  }
}

/**
 * بررسی وجود دسته فقط برای درخواست سند (بارگذاری کامل صفحه).
 *
 * صفحهٔ /category/[slug] با Cache Components پوستهٔ PPR دارد و notFound()
 * پس از شروع استریم فقط UI را عوض می‌کند، نه وضعیت HTTP را. برای اینکه
 * دستهٔ ناموجود واقعاً 404 بدهد، پیش از رندر و در پروکسی بررسی می‌شود.
 *
 * یک slug می‌تواند سر‌دسته یا زیردسته باشد؛ هر دو RPC موازی صدا زده می‌شوند.
 * فقط وقتی هر دو قطعاً null باشند 404 می‌دهیم. خطای شبکه/شکل داده یعنی
 * «نامعلوم» و صفحه خودش پیام خطا نشان می‌دهد (نه 404 دروغین).
 */
async function isCategoryNotFound(locale: string, slug: string): Promise<boolean> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return false;
  }

  const pLocale = locale === "fa" ? "fa" : "en";
  const [rootExists, leafExists] = await Promise.all([
    rpcHasResult("/rest/v1/rpc/get_root_category_page", {
      p_slug: slug,
      p_locale: pLocale,
    }),
    rpcHasResult("/rest/v1/rpc/get_category_page", {
      p_slug: slug,
      p_locale: pLocale,
      p_filters: {},
      p_sort: "newest",
      p_page: 1,
      p_page_size: 1,
    }),
  ]);

  return rootExists === false && leafExists === false;
}

/**
 * Proxy (در Next 16 جای middleware را گرفته).
 * ترتیب اجرا: اول مسیریابی زبان، بعد تازه‌سازی session روی همان response.
 * matcher: API، فایل‌های استاتیک و تصاویر را کنار می‌گذاریم.
 */
export default async function proxy(request: NextRequest) {
  const response = intlMiddleware(request);

  // اگر intl تصمیم به redirect گرفت (مثلاً / → /fa)، همان را برمی‌گردانیم
  if (response.headers.get("location")) {
    return response;
  }

  // فقط بارگذاری کامل/مستقیم سند؛ prefetch و ناوبری RSC لازم نیست دوباره
  // دیتابیس را صدا بزنند. ناوبری کلاینت همان UI 404 را از صفحه می‌گیرد.
  if (
    request.method === "GET" &&
    !request.headers.has("rsc") &&
    !request.headers.has("next-router-prefetch")
  ) {
    const match = /^\/(en|fa)\/category\/([^/]+)\/?$/.exec(request.nextUrl.pathname);
    if (match) {
      const [, locale, rawSlug] = match;
      let slug: string | null = null;
      try {
        slug = decodeURIComponent(rawSlug);
      } catch {
        // درصدگذاری نامعتبر (مثلاً %ZZ) به هیچ دسته‌ای تعلق ندارد.
      }
      if (
        slug == null ||
        !/^[a-z0-9-]+$/i.test(slug) ||
        slug.length > 120 ||
        (await isCategoryNotFound(locale, slug))
      ) {
        return NextResponse.rewrite(
          new URL(`/${locale}/not-found-page`, request.url),
          { status: 404 },
        );
      }
    }
  }

  // کوکی‌های تازه‌شده session روی همان response زبان نوشته می‌شوند
  return updateSession(request, response);
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
