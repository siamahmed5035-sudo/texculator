import { NextResponse } from "next/server";
import { readFile } from "fs/promises";
import { join } from "path";

export async function GET() {
  try {
    const filePath = join(process.cwd(), "texculator-app.zip");
    const fileBuffer = await readFile(filePath);
    return new NextResponse(fileBuffer, {
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": 'attachment; filename="texculator-app.zip"',
        "Content-Length": fileBuffer.byteLength.toString(),
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: "Download failed", details: String(err) },
      { status: 500 }
    );
  }
}
