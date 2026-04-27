/*
File: app/api/content/toggle-publish/route.ts
Version: v1.0
Updated: 2026-04-23 [Europe/Istanbul]
Status: STEP 6 - TOGGLE PUBLISH API
*/

import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const filePath = path.join(process.cwd(), "app/data/films.json");

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { id } = body;

    if (!id) {
      return NextResponse.json(
        {
          success: false,
          error: "Missing content id",
        },
        { status: 400 }
      );
    }

    if (!fs.existsSync(filePath)) {
      return NextResponse.json(
        {
          success: false,
          error: "films.json not found",
        },
        { status: 404 }
      );
    }

    const raw = fs.readFileSync(filePath, "utf-8");
    const items = JSON.parse(raw);

    if (!Array.isArray(items)) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid films.json format",
        },
        { status: 500 }
      );
    }

    const updated = items.map((item) => {
      if (item.id === id) {
        return {
          ...item,
          isPublished: !item.isPublished,
        };
      }
      return item;
    });

    fs.writeFileSync(filePath, JSON.stringify(updated, null, 2));

    const changedItem = updated.find((item) => item.id === id);

    return NextResponse.json({
      success: true,
      item: changedItem,
      message: "Publish status updated successfully",
    });
  } catch (error) {
    console.error("TOGGLE PUBLISH ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Failed to update publish status",
      },
      { status: 500 }
    );
  }
}