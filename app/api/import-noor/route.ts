import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    console.log("========== IMPORT NOOR ==========");
    console.log(JSON.stringify(body, null, 2));
    console.log("=================================");

    return NextResponse.json({
      success: true,
      received: body,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        error: "Invalid request",
      },
      {
        status: 400,
      }
    );
  }
}