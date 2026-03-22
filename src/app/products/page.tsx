import { db } from "@/lib/db";
import { ProductCard } from "@/components/ProductCard";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Products",
  description: "Browse our full catalog of premium products.",
};

interface ProductsPageProps {
  searchParams: Promise<{
    category?: string;
    sort?: string;
    q?: string;
  }>;
}

async function getProducts(params: {
  category?: string;
  sort?: string;
  q?: string;
}) {
  const where: Record<string, unknown> = { active: true };

  if (params.category) {
    where.category = { slug: params.category };
  }

  if (params.q) {
    where.OR = [
      { name: { contains: params.q, mode: "insensitive" } },
      { description: { contains: params.q, mode: "insensitive" } },
    ];
  }

  let orderBy: Record<string, string> = { createdAt: "desc" };
  switch (params.sort) {
    case "price-asc":
      orderBy = { price: "asc" };
      break;
    case "price-desc":
      orderBy = { price: "desc" };
      break;
    case "name":
      orderBy = { name: "asc" };
      break;
    case "newest":
    default:
      orderBy = { createdAt: "desc" };
  }

  const products = await db.product.findMany({
    where,
    include: { category: true },
    orderBy,
  });

  return products;
}

async function getCategories() {
  return db.category.findMany({
    orderBy: { name: "asc" },
  });
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const params = await searchParams;
  const [products, categories] = await Promise.all([
    getProducts(params),
    getCategories(),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Page header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">
          {params.category
            ? categories.find((c) => c.slug === params.category)?.name ??
              "Products"
            : "All Products"}
        </h1>
        <p className="mt-2 text-sm text-zinc-500">
          {products.length} {products.length === 1 ? "product" : "products"}{" "}
          found
        </p>
      </div>

      <div className="flex flex-col gap-8 lg:flex-row">
        {/* Sidebar filters */}
        <aside className="w-full shrink-0 lg:w-56">
          <div className="sticky top-24 space-y-6">
            {/* Category filter */}
            <div>
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Categories
              </h3>
              <ul className="space-y-1">
                <li>
                  <a
                    href="/products"
                    className={`block rounded-lg px-3 py-1.5 text-sm transition-colors ${
                      !params.category
                        ? "bg-zinc-800 font-medium text-white"
                        : "text-zinc-400 hover:text-white"
                    }`}
                  >
                    All
                  </a>
                </li>
                {categories.map((category) => (
                  <li key={category.id}>
                    <a
                      href={`/products?category=${category.slug}`}
                      className={`block rounded-lg px-3 py-1.5 text-sm transition-colors ${
                        params.category === category.slug
                          ? "bg-zinc-800 font-medium text-white"
                          : "text-zinc-400 hover:text-white"
                      }`}
                    >
                      {category.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Sort */}
            <div>
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Sort By
              </h3>
              <ul className="space-y-1">
                {[
                  { value: "newest", label: "Newest" },
                  { value: "price-asc", label: "Price: Low to High" },
                  { value: "price-desc", label: "Price: High to Low" },
                  { value: "name", label: "Name" },
                ].map((option) => (
                  <li key={option.value}>
                    <a
                      href={`/products?${params.category ? `category=${params.category}&` : ""}sort=${option.value}`}
                      className={`block rounded-lg px-3 py-1.5 text-sm transition-colors ${
                        (params.sort ?? "newest") === option.value
                          ? "bg-zinc-800 font-medium text-white"
                          : "text-zinc-400 hover:text-white"
                      }`}
                    >
                      {option.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </aside>

        {/* Product grid */}
        <div className="flex-1">
          {products.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  id={product.id}
                  name={product.name}
                  slug={product.slug}
                  price={product.price}
                  compareAt={product.compareAt}
                  image={product.images[0] ?? "/placeholder.png"}
                  category={product.category.name}
                />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-zinc-800 py-24">
              <svg
                className="mb-4 h-12 w-12 text-zinc-700"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1}
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z"
                />
              </svg>
              <p className="text-zinc-500">No products found.</p>
              <a
                href="/products"
                className="mt-3 text-sm text-indigo-400 hover:text-indigo-300"
              >
                Clear filters
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
