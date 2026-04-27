/*
File: app/api/home-content/route.ts
Version: v1.0
Updated: 2026-04-24 [Europe/Istanbul]
Status: CINENTO WATCH - HOME CONTENT API
*/

import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const filePath = path.join(process.cwd(), "app", "data", "home-content.json");

export async function GET() {
  try {
    if (!fs.existsSync(filePath)) {
      return NextResponse.json({});
    }

    const raw = fs.readFileSync(filePath, "utf-8");
    return NextResponse.json(JSON.parse(raw || "{}"));
  } catch {
    return NextResponse.json({});
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    fs.writeFileSync(filePath, JSON.stringify(body, null, 2), "utf-8");

    return NextResponse.json({
      success: true,
      content: body,
    });
  } catch {
    return NextResponse.json(
      {
        success: false,
        error: "Failed to save home content",
      },
      { status: 500 }
    );
  }
}