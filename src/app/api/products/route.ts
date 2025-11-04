// src/app/api/products/route.ts
import { NextResponse } from "next/server";
import { ProductService } from "@/backend/productService";

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const limit = Number(url.searchParams.get("limit") || "10");
    const offset = Number(url.searchParams.get("offset") || "0");
    const search = url.searchParams.get("search") || undefined;

    const svc = ProductService.getService();
    const { products, total } = await svc.getProducts(limit, offset, search);

    return NextResponse.json({ products, total }, { status: 200 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const svc = ProductService.getService();
    const created = await svc.createProduct(body);
    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to create product" }, { status: 500 });
  }
}
