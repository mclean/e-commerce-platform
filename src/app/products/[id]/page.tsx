import { notFound } from "next/navigation";
import Image from "next/image";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { AddToCartButton } from "./AddToCartButton";

interface ProductPageProps {
  params: Promise<{ id: string }>;
}

async function getProduct(slug: string) {
  const product = await db.product.findFirst({
    where: {
      OR: [{ slug }, { id: slug }],
      active: true,
    },
    include: { category: true },
  });
  return product;
}

async function getRelatedProducts(categoryId: string, excludeId: string) {
  return db.product.findMany({
    where: {
      categoryId,
      active: true,
      id: { not: excludeId },
    },
    include: { category: true },
    take: 4,
  });
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { id } = await params;
  const product = await getProduct(id);
  if (!product) return { title: "Product Not Found" };

  return {
    title: product.name,
    description: product.description.slice(0, 160),
    openGraph: {
      images: product.images[0] ? [product.images[0]] : [],
    },
  };
}

function formatPrice(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(cents / 100);
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { id } = await params;
  const product = await getProduct(id);

  if (!product) {
    notFound();
  }

  const relatedProducts = await getRelatedProducts(
    product.categoryId,
    product.id
  );

  const isOnSale =
    product.compareAt != null && product.compareAt > product.price;
  const inStock = product.inventory > 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav className="mb-8 flex items-center gap-2 text-sm text-zinc-500">
        <a href="/" className="hover:text-white">
          Home
        </a>
        <span>/</span>
        <a href="/products" className="hover:text-white">
          Products
        </a>
        <span>/</span>
        <a
          href={`/products?category=${product.category.slug}`}
          className="hover:text-white"
        >
          {product.category.name}
        </a>
        <span>/</span>
        <span className="text-zinc-300">{product.name}</span>
      </nav>

      {/* Product detail */}
      <div className="grid gap-10 lg:grid-cols-2">
        {/* Image gallery */}
        <div className="space-y-4">
          <div className="relative aspect-square overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900">
            <Image
              src={product.images[0] ?? "/placeholder.png"}
              alt={product.name}
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
              priority
            />
            {isOnSale && (
              <span className="absolute left-4 top-4 rounded-full bg-red-600 px-3 py-1 text-sm font-semibold text-white">
                Sale
              </span>
            )}
          </div>
          {product.images.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {product.images.slice(1, 5).map((img, i) => (
                <div
                  key={i}
                  className="relative aspect-square overflow-hidden rounded-lg border border-zinc-800 bg-zinc-900"
                >
                  <Image
                    src={img}
                    alt={`${product.name} - Image ${i + 2}`}
                    fill
                    sizes="120px"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Product info */}
        <div>
          <p className="mb-2 text-sm font-medium uppercase tracking-wider text-indigo-400">
            {product.category.name}
          </p>
          <h1 className="text-3xl font-bold text-white lg:text-4xl">
            {product.name}
          </h1>

          {/* Price */}
          <div className="mt-6 flex items-baseline gap-3">
            <span className="text-3xl font-bold text-white">
              {formatPrice(product.price)}
            </span>
            {isOnSale && product.compareAt && (
              <>
                <span className="text-xl text-zinc-500 line-through">
                  {formatPrice(product.compareAt)}
                </span>
                <span className="rounded-full bg-red-600/10 px-2.5 py-0.5 text-sm font-medium text-red-400">
                  Save {formatPrice(product.compareAt - product.price)}
                </span>
              </>
            )}
          </div>

          {/* Stock status */}
          <div className="mt-4 flex items-center gap-2">
            <span
              className={`inline-block h-2 w-2 rounded-full ${
                inStock ? "bg-green-500" : "bg-red-500"
              }`}
            />
            <span
              className={`text-sm font-medium ${
                inStock ? "text-green-400" : "text-red-400"
              }`}
            >
              {inStock
                ? product.inventory < 10
                  ? `Only ${product.inventory} left in stock`
                  : "In Stock"
                : "Out of Stock"}
            </span>
          </div>

          {/* Description */}
          <div className="mt-8 border-t border-zinc-800 pt-8">
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-zinc-400">
              Description
            </h2>
            <div className="prose prose-invert prose-sm max-w-none text-zinc-400">
              <p>{product.description}</p>
            </div>
          </div>

          {/* Add to cart */}
          <div className="mt-8 border-t border-zinc-800 pt-8">
            <AddToCartButton
              product={{
                id: product.id,
                name: product.name,
                price: product.price,
                image: product.images[0] ?? "/placeholder.png",
              }}
              disabled={!inStock}
            />
          </div>

          {/* Details */}
          <div className="mt-8 grid grid-cols-2 gap-4 border-t border-zinc-800 pt-8">
            <div className="rounded-lg bg-zinc-900 p-4">
              <p className="text-xs font-medium uppercase text-zinc-500">SKU</p>
              <p className="mt-1 text-sm font-mono text-zinc-300">
                {product.sku}
              </p>
            </div>
            <div className="rounded-lg bg-zinc-900 p-4">
              <p className="text-xs font-medium uppercase text-zinc-500">
                Category
              </p>
              <p className="mt-1 text-sm text-zinc-300">
                {product.category.name}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Related products */}
      {relatedProducts.length > 0 && (
        <section className="mt-20">
          <h2 className="mb-6 text-xl font-bold text-white">
            You May Also Like
          </h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {relatedProducts.map((related) => (
              <a
                key={related.id}
                href={`/products/${related.slug}`}
                className="group overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900 transition-all hover:border-zinc-600"
              >
                <div className="relative aspect-square overflow-hidden">
                  <Image
                    src={related.images[0] ?? "/placeholder.png"}
                    alt={related.name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-4">
                  <h3 className="text-sm font-semibold text-zinc-100">
                    {related.name}
                  </h3>
                  <p className="mt-1 text-sm font-bold text-white">
                    {formatPrice(related.price)}
                  </p>
                </div>
              </a>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
