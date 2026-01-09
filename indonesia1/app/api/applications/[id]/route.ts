import { NextRequest, NextResponse } from "next/server";
import ApplicationService from "@/server/services/applicationService";
import customError from "@/server/errorHandler/customError";
import { BadRequest } from "@/server/errorHandler/classError";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const result = await ApplicationService.getApplicationById(parseInt(id));

    return NextResponse.json({
      success: true,
      data: result,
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

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();

    if (
      !body.name ||
      !body.birth_place ||
      !body.birth_date ||
      !body.gender ||
      !body.address ||
      !body.post_code
    ) {
      throw new BadRequest("Personal information fields are required");
    }

    const result = await ApplicationService.updateApplication(parseInt(id), {
      name: body.name,
      birth_place: body.birth_place,
      birth_date: body.birth_date,
      gender: body.gender,
      address: body.address,
      post_code: body.post_code,
      option_ids: body.option_ids || [],
    });

    return NextResponse.json({
      success: true,
      message: "Application updated successfully with recalculated score",
      data: result,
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

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await ApplicationService.deleteApplication(parseInt(id));

    return NextResponse.json({
      success: true,
      message: "Application deleted successfully",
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
