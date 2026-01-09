import { NextRequest, NextResponse } from "next/server";
import ApplicationService from "@/server/services/applicationService";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = parseInt(params.id);
    const result = await ApplicationService.getApplicationById(id);

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        message: error.message || "Internal server error",
      },
      { status: error.message === "Application not found" ? 404 : 500 }
    );
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = parseInt(params.id);
    const body = await req.json();

    if (!body.application_name) {
      return NextResponse.json(
        {
          success: false,
          message: "application_name is required",
        },
        { status: 400 }
      );
    }

    const result = await ApplicationService.updateApplication(id, {
      application_name: body.application_name,
      notes: body.notes,
      selected_options: body.selected_options || [],
    });

    return NextResponse.json({
      success: true,
      message: "Application updated successfully with recalculated score",
      data: result,
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        message: error.message || "Internal server error",
      },
      { status: error.message === "Application not found" ? 404 : 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = parseInt(params.id);
    await ApplicationService.deleteApplication(id);

    return NextResponse.json({
      success: true,
      message: "Application deleted successfully",
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        message: error.message || "Internal server error",
      },
      { status: error.message === "Application not found" ? 404 : 500 }
    );
  }
}
