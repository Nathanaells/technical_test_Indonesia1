import { NextRequest, NextResponse } from "next/server";
import ApplicationService from "@/server/services/applicationService";
import { Gender } from "@/server/types/type";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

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
            "All fields are required (name, birth_place, birth_date, gender, address, post_code)",
        },
        { status: 400 }
      );
    }

    if (!body.option_ids || !Array.isArray(body.option_ids)) {
      return NextResponse.json(
        {
          success: false,
          message: "option_ids must be an array of option IDs",
        },
        { status: 400 }
      );
    }

    if (body.option_ids.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "At least one option must be selected",
        },
        { status: 400 }
      );
    }

    // Validate gender enum
    if (!Object.values(Gender).includes(body.gender)) {
      return NextResponse.json(
        {
          success: false,
          message: `Gender must be one of: ${Object.values(Gender).join(", ")}`,
        },
        { status: 400 }
      );
    }

    const result = await ApplicationService.createApplication({
      name: body.name,
      birth_place: body.birth_place,
      birth_date: new Date(body.birth_date),
      gender: body.gender as Gender,
      address: body.address,
      post_code: String(body.post_code), // Ensure string
      option_ids: body.option_ids,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Application created successfully",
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
    const limit = Number(searchParams.get("limit")) || 10;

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
