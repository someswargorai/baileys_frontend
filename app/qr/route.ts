import { NextResponse } from "next/server";
import QRCode from "qrcode";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { value?: string };
    const value = body?.value?.trim();

    if (!value) {
      return NextResponse.json(
        { error: "Missing 'value' in request body" },
        { status: 400 }
      );
    }

    const svg = await QRCode.toString(value, {
      type: "svg",
      errorCorrectionLevel: "M",
      margin: 2,
      color: {
        dark: "#000000",
        light: "#ffffff",
      },
    });

    return NextResponse.json({ svg });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to generate QR code";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
