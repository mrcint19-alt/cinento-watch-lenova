/*
File: app/api/home-content/route.ts
Version: v1.1
Updated: 2026-04-24 [Europe/Istanbul]
Status: CINENTO WATCH - HOME CONTENT API SAFE / NO ROLLBACK
*/

import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const dataDir = path.join(process.cwd(), "app", "data");
const filePath = path.join(dataDir, "home-content.json");

const defaultContent = {
  hero: {
    title: "From Idea to International Film Market",
    subtitle: "A new cinematic platform in progress",
    description: "Discover CINENTO streaming experience",
    primaryButton: "Start Watching",
    primaryLink: "__featured__",
    secondaryButton: "Browse Films",
    secondaryLink: "#streaming-now",
    tertiaryButton: "Explore Platform",
    tertiaryLink: "#platform-vision",
  },
  finalCta: {
    title: "Ready to Explore CINENTO?",
    description: "Start watching today",
    primaryButton: "Start Watching",
    primaryLink: "__featured__",
    secondaryButton: "Browse Films",
    secondaryLink: "#streaming-now",
  },
};

function ensureFile() {
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify(defaultContent, null, 2), "utf-8");
  }
}

export async function GET() {
  try {
    ensureFile();

    const raw = fs.readFileSync(filePath, "utf-8");
    return NextResponse.json(JSON.parse(raw || JSON.stringify(defaultContent)));
  } catch {
    return NextResponse.json(defaultContent);
  }
}

export async function POST(req: NextRequest) {
  try {
    ensureFile();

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