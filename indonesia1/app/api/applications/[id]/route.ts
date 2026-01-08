import { NextRequest, NextResponse } from "next/server";
import ApplicationService from "@/server/services/applicationService";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const result = await ApplicationService.getApplicationById(
      Number(params.id)
    );

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error: any) {
    console.error("Error getting application:", error);
    const statusCode = error.message === "Application not found" ? 404 : 500;
    return NextResponse.json(
      {
        success: false,
        message: error.message || "Internal server error",
      },
      { status: statusCode }
    );
  }
}
export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await req.json();

    const updateData: any = {};
    if (body.name) updateData.name = body.name;
    if (body.birth_place) updateData.birth_place = body.birth_place;
    if (body.birth_date) updateData.birth_date = new Date(body.birth_date);
    if (body.gender) updateData.gender = body.gender;
    if (body.address) updateData.address = body.address;
    if (body.post_code) updateData.post_code = body.post_code;
    if (body.option_ids) updateData.option_ids = body.option_ids;

    const result = await ApplicationService.updateApplication(
      Number(params.id),
      updateData
    );

    return NextResponse.json({
      success: true,
      message: "Application updated successfully",
      data: result,
    });
  } catch (error: any) {
    console.error("Error updating application:", error);
    const statusCode = error.message === "Application not found" ? 404 : 500;
    return NextResponse.json(
      {
        success: false,
        message: error.message || "Internal server error",
      },
      { status: statusCode }
    );
  }
}


export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await ApplicationService.deleteApplication(Number(params.id));

    return NextResponse.json({
      success: true,
      message: "Application deleted successfully",
    });
  } catch (error: any) {
    console.error("Error deleting application:", error);
    const statusCode = error.message === "Application not found" ? 404 : 500;
    return NextResponse.json(
      {
        success: false,
        message: error.message || "Internal server error",
      },
      { status: statusCode }
    );
  }
}
