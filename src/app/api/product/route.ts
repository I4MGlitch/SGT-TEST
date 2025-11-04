import axios from "axios";
import { request } from "http";
import { NextResponse } from "next/server";

const EXTERNAL_BASE = "https://external-api.example.com/api/web/v1/product";

export async function GET (req: Request)
{
    try
    {
        const url = new URL(req.url);
        const product_id = url.searchParams.get("product_id");
        const res = await axios.get(EXTERNAL_BASE, {params: {product_id} });
        return NextResponse.json(res.data);
    } catch(error)
    {
        console.error("GET/Product", error);
        return NextResponse.json({error: "Failed to fetch"} , {status: 500 });
    }
}

export async function POST (req: Request)
{
    try
    {
        const body = await req.json();
        const res = await axios.post(EXTERNAL_BASE, body);
        return NextResponse.json(res.data);
    } catch(error)
    {
        console.error("POST/product", error);
        return NextResponse.json({error:"Failed to create"} , {status: 500})
    }
}