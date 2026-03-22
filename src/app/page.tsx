import Link from "next/link";
import { db } from "@/lib/db";
import { ProductCard } from "@/components/ProductCard";

async function getFeaturedProducts() {
  const products = await db.product.findMany({
    where: { featured: true, active: true },
    include: { category: true },
    take: 8,
    orderBy: { createdAt: "desc" },
  });
  return products;
}

async function getCategories() {
  const categories = await db.category.findMany({
    include: { _count: { select: { products: true } } },
    orderBy: { name: "asc" },
  });
  return categories;
}

export default async function HomePage() {
  const [featuredProducts, categories] = await Promise.all([
    getFeaturedProducts(),
    getCategories(),
  ]);

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-zinc-950">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-950/40 via-zinc-950 to-zinc-950" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(99,102,241,0.15),transparent_50%)]" />
        <div className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-32 lg:px-8 lg:py-40">
          <div className="max-w-2xl">
            <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-indigo-400">
              New Collection 2025
            </p>
            <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Discover Products{" "}
              <span className="bg-gradient-to-r from-indigo-400 to-violet-400 bg-clip-text text-transparent">
                You&apos;ll Love
              </span>
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-zinc-400">
              Curated collection of premium products with fast shipping,
              hassle-free returns, and secure checkout powered by Stripe.
            </p>
            <div className="mt-10 flex items-center gap-4">
              <Link
                href="/products"
                className="rounded-lg bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition-all hover:bg-indigo-500 hover:shadow-indigo-600/40"
              >
                Shop All Products
              </Link>
              <Link
                href="/products?sort=newest"
                className="rounded-lg border border-zinc-700 px-6 py-3 text-sm font-semibold text-zinc-300 transition-colors hover:border-zinc-500 hover:text-white"
              >
                New Arrivals
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      {categories.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-bold text-white">
                Shop by Category
              </h2>
              <p className="mt-1 text-sm text-zinc-500">
                Browse our curated collections
              </p>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => (
              <Link
                key={category.id}
                href={`/products?category=${category.slug}`}
                className="group relative overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900 p-6 transition-all hover:border-zinc-600 hover:bg-zinc-800/50"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-white">
                      {category.name}
                    </h3>
                    {category.description && (
                      <p className="mt-1 text-sm text-zinc-500">
                        {category.description}
                      </p>
                    )}
                    <p className="mt-2 text-xs text-zinc-600">
                      {category._count.products}{" "}
                      {category._count.products === 1 ? "product" : "products"}
                    </p>
                  </div>
                  <svg
                    className="h-5 w-5 text-zinc-600 transition-transform group-hover:translate-x-1 group-hover:text-indigo-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={2}
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="m8.25 4.5 7.5 7.5-7.5 7.5"
                    />
                  </svg>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Featured Products Section */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold text-white">
              Featured Products
            </h2>
            <p className="mt-1 text-sm text-zinc-500">
              Hand-picked favorites from our collection
            </p>
          </div>
          <Link
            href="/products"
            className="text-sm font-medium text-indigo-400 transition-colors hover:text-indigo-300"
          >
            View All &rarr;
          </Link>
        </div>

        {featuredProducts.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featuredProducts.map((product) => (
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
          <div className="rounded-xl border border-dashed border-zinc-800 py-16 text-center">
            <p className="text-zinc-500">
              No featured products yet. Add products with{" "}
              <code className="rounded bg-zinc-800 px-2 py-0.5 text-xs text-zinc-300">
                featured: true
              </code>{" "}
              in the database.
            </p>
          </div>
        )}
      </section>

      {/* Newsletter / CTA Section */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-700 p-8 sm:p-12">
          <div className="mx-auto max-w-xl text-center">
            <h2 className="text-2xl font-bold text-white sm:text-3xl">
              Get 15% Off Your First Order
            </h2>
            <p className="mt-3 text-indigo-100">
              Subscribe to our newsletter for exclusive deals, early access to
              new arrivals, and style tips delivered to your inbox.
            </p>
            <form className="mt-8 flex gap-3 sm:mx-auto sm:max-w-md">
              <input
                type="email"
                placeholder="Enter your email"
                className="min-w-0 flex-1 rounded-lg border-0 bg-white/10 px-4 py-3 text-sm text-white placeholder-indigo-200 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-white/30"
              />
              <button
                type="submit"
                className="rounded-lg bg-white px-6 py-3 text-sm font-semibold text-indigo-700 transition-colors hover:bg-indigo-50"
              >
                Subscribe
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
