import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { db } from "@/lib/db";

interface CheckoutItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { items } = body as { items: CheckoutItem[] };

    if (!items || items.length === 0) {
      return NextResponse.json(
        { error: "No items provided" },
        { status: 400 }
      );
    }

    // Validate items against database to prevent price manipulation
    const productIds = items.map((item) => item.id);
    const dbProducts = await db.product.findMany({
      where: { id: { in: productIds }, active: true },
    });

    const productMap = new Map(dbProducts.map((p) => [p.id, p]));

    // Build line items with verified prices from database
    const lineItems = items
      .map((item) => {
        const dbProduct = productMap.get(item.id);
        if (!dbProduct) return null;

        return {
          price_data: {
            currency: "usd",
            product_data: {
              name: dbProduct.name,
              images: dbProduct.images.length > 0 ? [dbProduct.images[0]] : [],
              metadata: {
                productId: dbProduct.id,
              },
            },
            unit_amount: dbProduct.price, // Use verified price from DB
          },
          quantity: item.quantity,
        };
      })
      .filter(Boolean) as Array<{
      price_data: {
        currency: string;
        product_data: {
          name: string;
          images: string[];
          metadata: { productId: string };
        };
        unit_amount: number;
      };
      quantity: number;
    }>;

    if (lineItems.length === 0) {
      return NextResponse.json(
        { error: "No valid products found" },
        { status: 400 }
      );
    }

    // Check inventory
    for (const item of items) {
      const dbProduct = productMap.get(item.id);
      if (dbProduct && dbProduct.inventory < item.quantity) {
        return NextResponse.json(
          {
            error: `Insufficient stock for "${dbProduct.name}". Only ${dbProduct.inventory} available.`,
          },
          { status: 400 }
        );
      }
    }

    // Calculate totals for order record
    const subtotalCents = lineItems.reduce(
      (sum, li) => sum + li.price_data.unit_amount * li.quantity,
      0
    );
    const shippingCents = subtotalCents > 5000 ? 0 : 999;

    // Create Stripe checkout session
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      line_items: lineItems,
      shipping_options:
        shippingCents === 0
          ? [
              {
                shipping_rate_data: {
                  type: "fixed_amount",
                  fixed_amount: { amount: 0, currency: "usd" },
                  display_name: "Free Shipping",
                  delivery_estimate: {
                    minimum: { unit: "business_day", value: 3 },
                    maximum: { unit: "business_day", value: 7 },
                  },
                },
              },
            ]
          : [
              {
                shipping_rate_data: {
                  type: "fixed_amount",
                  fixed_amount: { amount: shippingCents, currency: "usd" },
                  display_name: "Standard Shipping",
                  delivery_estimate: {
                    minimum: { unit: "business_day", value: 5 },
                    maximum: { unit: "business_day", value: 10 },
                  },
                },
              },
              {
                shipping_rate_data: {
                  type: "fixed_amount",
                  fixed_amount: { amount: 1999, currency: "usd" },
                  display_name: "Express Shipping",
                  delivery_estimate: {
                    minimum: { unit: "business_day", value: 1 },
                    maximum: { unit: "business_day", value: 3 },
                  },
                },
              },
            ],
      automatic_tax: { enabled: false },
      success_url: `${getBaseUrl()}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${getBaseUrl()}/cart`,
      metadata: {
        orderItems: JSON.stringify(
          items.map((item) => ({
            productId: item.id,
            quantity: item.quantity,
          }))
        ),
      },
    });

    // Create a pending order in our database
    await db.order.create({
      data: {
        stripeSessionId: session.id,
        status: "PENDING",
        subtotalCents,
        shippingCents,
        totalCents: subtotalCents + shippingCents,
        items: {
          create: items
            .filter((item) => productMap.has(item.id))
            .map((item) => ({
              productId: item.id,
              quantity: item.quantity,
              priceCents: productMap.get(item.id)!.price,
            })),
        },
      },
    });

    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error("Checkout error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

function getBaseUrl(): string {
  if (process.env.NEXT_PUBLIC_APP_URL) {
    return process.env.NEXT_PUBLIC_APP_URL;
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  return "http://localhost:3000";
}
