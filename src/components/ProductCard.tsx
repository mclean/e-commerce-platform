"use client";

import Image from "next/image";
import Link from "next/link";
import { useCart } from "./CartProvider";

interface ProductCardProps {
  id: string;
  name: string;
  slug: string;
  price: number;
  compareAt?: number | null;
  image: string;
  category: string;
}

function formatPrice(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(cents / 100);
}

export function ProductCard({
  id,
  name,
  slug,
  price,
  compareAt,
  image,
  category,
}: ProductCardProps) {
  const { addItem } = useCart();

  const isOnSale = compareAt != null && compareAt > price;
  const discountPct = isOnSale
    ? Math.round(((compareAt - price) / compareAt) * 100)
    : 0;

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900 transition-all hover:border-zinc-600 hover:shadow-lg hover:shadow-zinc-900/50">
      <Link href={`/products/${slug}`} className="relative aspect-square overflow-hidden">
        <Image
          src={image}
          alt={name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {isOnSale && (
          <span className="absolute left-3 top-3 rounded-full bg-red-600 px-2.5 py-1 text-xs font-semibold text-white">
            -{discountPct}%
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <p className="mb-1 text-xs font-medium uppercase tracking-wider text-zinc-500">
          {category}
        </p>
        <Link href={`/products/${slug}`}>
          <h3 className="mb-2 text-sm font-semibold text-zinc-100 transition-colors group-hover:text-white">
            {name}
          </h3>
        </Link>

        <div className="mt-auto flex items-center justify-between pt-3">
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-bold text-white">
              {formatPrice(price)}
            </span>
            {isOnSale && (
              <span className="text-sm text-zinc-500 line-through">
                {formatPrice(compareAt)}
              </span>
            )}
          </div>

          <button
            onClick={(e) => {
              e.preventDefault();
              addItem({ id, name, price, image });
            }}
            className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-indigo-500 active:bg-indigo-700"
          >
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
}
