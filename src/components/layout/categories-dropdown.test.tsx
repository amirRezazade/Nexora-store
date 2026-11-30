import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { CategoriesDropdown } from "./categories-dropdown";
import type { CategoryMenuData } from "@/server/dal/category-menu";

vi.mock("@/i18n/navigation", () => ({
  usePathname: () => "/",
  Link: ({
    href,
    children,
    onClick,
    ...rest
  }: React.ComponentProps<"a">) => (
    <a
      href={href}
      onClick={(event) => {
        event.preventDefault();
        onClick?.(event);
      }}
      {...rest}
    >
      {children}
    </a>
  ),
}));

vi.mock("next-intl", () => ({
  useLocale: () => "fa",
  useTranslations: () => (key: string, values?: Record<string, unknown>) => {
    if (typeof values?.category === "string") return `${key}:${values.category}`;
    if (values?.percent !== undefined) return `${key}:${values.percent}`;
    return key;
  },
}));

const product = {
  id: "product-runner",
  slug: "runner",
  categoryId: "cat-sneakers",
  name: "Runner",
  nameFa: "کفش دونده",
  imageUrl: "/promo/runner.png",
  price: 80,
  compareAtPrice: 100,
};

const data: CategoryMenuData = {
  status: "ok",
  categories: [
    {
      id: "cat-footwear",
      slug: "footwear",
      name: "Footwear",
      nameFa: "کفش",
      imageUrl: "/promo/footwear.png",
      children: [
        {
          id: "cat-sneakers",
          slug: "sneakers",
          name: "Sneakers",
          nameFa: "اسنیکر",
          products: [product],
        },
      ],
    },
    {
      id: "cat-audio",
      slug: "audio",
      name: "Audio",
      nameFa: "صدا",
      imageUrl: null,
      children: [],
    },
  ],
  topDeal: product,
};

function openMenu() {
  fireEvent.click(screen.getByRole("button", { name: "categories" }));
}

describe("CategoriesDropdown", () => {
  it("با کلیک باز میشود و سه ستون را با محتوای دسته اکتیو نشان میدهد", () => {
    const { container } = render(<CategoriesDropdown data={data} />);

    expect(screen.queryByText("categoriesHeading")).not.toBeInTheDocument();

    openMenu();

    expect(screen.getByText("categoriesHeading")).toBeInTheDocument();
    expect(screen.getByText("viewAllShort")).toBeInTheDocument();
    expect(screen.getAllByText("کفش").length).toBeGreaterThan(0);
    expect(screen.getAllByText("صدا").length).toBeGreaterThan(0);
    expect(screen.getByText("اسنیکر")).toBeInTheDocument();
    // محصول هم در ستون وسط و هم بهعنوان بهترین تخفیف در ستون سوم میآید
    expect(screen.getAllByText("کفش دونده")).toHaveLength(2);
    expect(screen.getByText("dealDiscount:20")).toBeInTheDocument();
    expect(screen.getByText("hotDeal")).toBeInTheDocument();
    expect(screen.getByText("viewProduct")).toBeInTheDocument();
    expect(container.querySelector('[data-active-category-image]')).toBeTruthy();
    expect(container.querySelector('[data-category-promo-bg]')).toBeTruthy();
    expect(container.querySelector('[data-promo-product]')).toBeTruthy();

    // آیکون پیشفرض فقط برای دستهای که عکس ندارند
    expect(container.querySelectorAll('svg[data-icon="category-fallback"]')).toHaveLength(1);
  });

  it("دسته اکتیو را با پسزمینه و رنگ primary مشخص میکند", () => {
    render(<CategoriesDropdown data={data} />);
    openMenu();

    const activeLink = screen.getByRole("link", { name: "کفش" });
    expect(activeLink.className).toContain("bg-primary-soft");
    expect(activeLink.className).toContain("text-primary-text");
  });

  it("لینک All به /category و لینکهای واقعی به دسته و محصول میسازد", () => {
    render(<CategoriesDropdown data={data} />);
    openMenu();

    const hrefs = screen.getAllByRole("link").map((link) => link.getAttribute("href"));

    expect(hrefs).toContain("/category");
    expect(hrefs).toContain("/category/footwear");
    expect(hrefs).toContain("/category/audio");
    expect(hrefs).toContain("/category/sneakers");
    expect(hrefs).toContain("/product/runner");
  });

  it("با هاور یا فوکوس روی دسته دیگر، ستون وسط عوض میشود", () => {
    render(<CategoriesDropdown data={data} />);
    openMenu();

    expect(screen.getByText("اسنیکر")).toBeInTheDocument();

    fireEvent.mouseOver(screen.getAllByText("صدا")[0]);

    expect(screen.queryByText("اسنیکر")).not.toBeInTheDocument();
    expect(screen.getByText("noSubcategories")).toBeInTheDocument();

    fireEvent.focus(screen.getAllByText("کفش")[0]);

    expect(screen.getByText("اسنیکر")).toBeInTheDocument();
  });

  it("Escape پنل را میبندد و فوکوس را به دکمه برمیگرداند", () => {
    render(<CategoriesDropdown data={data} />);
    openMenu();

    const trigger = screen.getByRole("button", { name: "categories" });
    expect(trigger).toHaveAttribute("aria-expanded", "true");

    fireEvent.keyDown(window, { key: "Escape" });

    expect(screen.queryByText("categoriesHeading")).not.toBeInTheDocument();
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger).toHaveFocus();
  });

  it("کلیک بیرون و کلیک لینک داخلی پنل را میبندند", () => {
    render(<CategoriesDropdown data={data} />);
    openMenu();

    fireEvent.mouseDown(document.body);

    expect(screen.queryByText("categoriesHeading")).not.toBeInTheDocument();

    openMenu();
    fireEvent.click(screen.getByRole("link", { name: "viewAllShort" }));

    expect(screen.queryByText("categoriesHeading")).not.toBeInTheDocument();
  });

  it("وقتی دستهای از سرور نیامده باشد پیام جایگزین نشان میدهد", () => {
    render(
      <CategoriesDropdown data={{ status: "ok", categories: [], topDeal: null }} />,
    );
    openMenu();

    expect(screen.getAllByText("categoriesUnavailable").length).toBeGreaterThan(0);
    expect(screen.getByRole("link", { name: "viewAllShort" })).toBeInTheDocument();
    expect(screen.queryByText("dealDiscount:20")).not.toBeInTheDocument();
  });
});
