/*
File: app/api/content/duplicate/route.ts
Version: v1.0
Updated: 2026-04-24 [Europe/Istanbul]
Status: CINENTO WATCH - DUPLICATE CONTENT API / NO ROLLBACK
*/

import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const filePath = path.join(process.cwd(), "app", "data", "films.json");

function slugify(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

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

    const original = items.find((item: any) => String(item.id) === String(id));

    if (!original) {
      return NextResponse.json(
        { success: false, error: "Content not found" },
        { status: 404 }
      );
    }

    const baseTitle = `${original.title} Copy`;
    const baseSlug = slugify(baseTitle);

    let finalSlug = baseSlug;
    let counter = 1;

    while (items.some((item: any) => item.slug === finalSlug)) {
      counter += 1;
      finalSlug = `${baseSlug}-${counter}`;
    }

    const duplicatedItem = {
      ...original,
      id: crypto.randomUUID(),
      title: baseTitle,
      slug: finalSlug,
      isPublished: false,
      isFeatured: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    items.unshift(duplicatedItem);

    fs.writeFileSync(filePath, JSON.stringify(items, null, 2), "utf-8");

    return NextResponse.json({
      success: true,
      item: duplicatedItem,
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error ? error.message : "Failed to duplicate content",
      },
      { status: 500 }
    );
  }
}