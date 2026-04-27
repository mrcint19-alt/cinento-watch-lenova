/*
File: app/api/content/toggle-featured/route.ts
Version: v1.0
Updated: 2026-04-24 [Europe/Istanbul]
Status: CINENTO WATCH - TOGGLE FEATURED API / NO ROLLBACK
*/

import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const filePath = path.join(process.cwd(), "app", "data", "films.json");

export async function POST(req: NextRequest) {
  try {
    const { id } = await req.json();

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Missing content id" },
        { status: 400 }
      );
    }

    if (!fs.existsSync(filePath)) {
      return NextResponse.json(
        { success: false, error: "films.json not found" },
        { status: 404 }
      );
    }

    const raw = fs.readFileSync(filePath, "utf-8");
    const items = JSON.parse(raw || "[]");

    const index = items.findIndex((item: any) => String(item.id) === String(id));

    if (index === -1) {
      return NextResponse.json(
        { success: false, error: "Content not found" },
        { status: 404 }
      );
    }

    items[index].isFeatured = !Boolean(items[index].isFeatured);
    items[index].updatedAt = new Date().toISOString();

    fs.writeFileSync(filePath, JSON.stringify(items, null, 2), "utf-8");

    return NextResponse.json({
      success: true,
      item: items[index],
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error ? error.message : "Failed to toggle featured",
      },
      { status: 500 }
    );
  }
}