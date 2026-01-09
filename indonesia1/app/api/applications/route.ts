import { NextRequest, NextResponse } from "next/server";
import ApplicationService from "@/server/services/applicationService";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // Validate required personal information fields
    if (
      !body.name ||
      !body.birth_place ||
      !body.birth_date ||
      !body.gender ||
      !body.address ||
      !body.post_code
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Personal information fields are required (name, birth_place, birth_date, gender, address, post_code)",
        },
        { status: 400 }
      );
    }

    // Get user_id from cookies
    const cookies = req.cookies;
    const user_id = cookies.get("user_id")?.value;

    if (!user_id) {
      return NextResponse.json(
        {
          success: false,
          message: "User not authenticated",
        },
        { status: 401 }
      );
    }

    const result = await ApplicationService.createApplication({
      user_id: parseInt(user_id),
      name: body.name,
      birth_place: body.birth_place,
      birth_date: body.birth_date,
      gender: body.gender,
      address: body.address,
      post_code: body.post_code,
      option_ids: body.option_ids || [],
    });

    return NextResponse.json(
      {
        success: true,
        message: result.total_score
          ? "Application created successfully with score calculated"
          : "Application created successfully",
        data: result,
      },
      { status: 201 }
    );
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        message: error.message || "Internal server error",
      },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    const page = Number(searchParams.get("page")) || 1;
    const limit = Number(searchParams.get("limit")) || 100;

    const result = await ApplicationService.getAllApplications(page, limit);

    return NextResponse.json({
      success: true,
      ...result,
    });
  } catch (error: any) {
    console.error("Error getting applications:", error);
    return NextResponse.json(
      {
        success: false,
        message: error.message || "Internal server error",
      },
      { status: 500 }
    );
  }
}
