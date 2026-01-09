import { NextRequest, NextResponse } from "next/server";
import ApplicationService from "@/server/services/applicationService";
import customError from "@/server/errorHandler/customError";
import {
  BadRequest,
  UnauthorizedError,
} from "@/server/errorHandler/classError";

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
      throw new BadRequest(
        "Personal information fields are required (name, birth_place, birth_date, gender, address, post_code)"
      );
    }

    const cookies = req.cookies;
    const user_id = cookies.get("user_id")?.value;

    if (!user_id) {
      throw new UnauthorizedError("User not authenticated");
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
    const errorResponse = customError(error);
    return NextResponse.json(
      {
        success: false,
        message: errorResponse.message,
      },
      { status: errorResponse.status }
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
    const errorResponse = customError(error);
    return NextResponse.json(
      {
        success: false,
        message: errorResponse.message,
      },
      { status: errorResponse.status }
    );
  }
}
