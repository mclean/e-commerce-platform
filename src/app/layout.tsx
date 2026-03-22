import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/components/CartProvider";
import { Navbar } from "@/components/Navbar";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "StoreFront | Modern E-Commerce",
    template: "%s | StoreFront",
  },
  description:
    "A modern e-commerce platform with curated products, secure checkout, and fast delivery.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.className}>
      <body className="min-h-screen bg-zinc-950 text-zinc-100 antialiased">
        <CartProvider>
          <Navbar />
          <main>{children}</main>
          <footer className="mt-24 border-t border-zinc-800 bg-zinc-950">
            <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
              <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <h3 className="text-sm font-semibold uppercase tracking-wider text-zinc-400">
                    Shop
                  </h3>
                  <ul className="mt-4 space-y-2 text-sm text-zinc-500">
                    <li><a href="/products" className="hover:text-white">All Products</a></li>
                    <li><a href="/products?category=electronics" className="hover:text-white">Electronics</a></li>
                    <li><a href="/products?category=clothing" className="hover:text-white">Clothing</a></li>
                    <li><a href="/products?category=accessories" className="hover:text-white">Accessories</a></li>
                  </ul>
                </div>
                <div>
                  <h3 className="text-sm font-semibold uppercase tracking-wider text-zinc-400">
                    Support
                  </h3>
                  <ul className="mt-4 space-y-2 text-sm text-zinc-500">
                    <li><a href="#" className="hover:text-white">Contact Us</a></li>
                    <li><a href="#" className="hover:text-white">Shipping Info</a></li>
                    <li><a href="#" className="hover:text-white">Returns & Exchanges</a></li>
                    <li><a href="#" className="hover:text-white">FAQ</a></li>
                  </ul>
                </div>
                <div>
                  <h3 className="text-sm font-semibold uppercase tracking-wider text-zinc-400">
                    Company
                  </h3>
                  <ul className="mt-4 space-y-2 text-sm text-zinc-500">
                    <li><a href="#" className="hover:text-white">About</a></li>
                    <li><a href="#" className="hover:text-white">Blog</a></li>
                    <li><a href="#" className="hover:text-white">Careers</a></li>
                    <li><a href="#" className="hover:text-white">Press</a></li>
                  </ul>
                </div>
                <div>
                  <h3 className="text-sm font-semibold uppercase tracking-wider text-zinc-400">
                    Legal
                  </h3>
                  <ul className="mt-4 space-y-2 text-sm text-zinc-500">
                    <li><a href="#" className="hover:text-white">Privacy Policy</a></li>
                    <li><a href="#" className="hover:text-white">Terms of Service</a></li>
                    <li><a href="#" className="hover:text-white">Cookie Policy</a></li>
                  </ul>
                </div>
              </div>
              <div className="mt-12 border-t border-zinc-800 pt-8 text-center text-sm text-zinc-600">
                <p>&copy; {new Date().getFullYear()} StoreFront. All rights reserved.</p>
              </div>
            </div>
          </footer>
        </CartProvider>
      </body>
    </html>
  );
}
