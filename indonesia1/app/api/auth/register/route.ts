import { NextRequest, NextResponse } from "next/server";
import db from "@/server/models"; // ✅ Import models
import { hashPassword } from "@/server/helpers/bcrypt";
import customError from "@/server/errorHandler/customError";
import { BadRequest, ForbiddenError } from "@/server/errorHandler/classError";

export async function POST(req: NextRequest) {
  try {
    const { username, password } = await req.json();

    if (!username || !password) {
      throw new BadRequest("Username and password are required");
    }

    const existingAdmin = await db.Admin.findOne({
      where: { username },
    });

    if (existingAdmin) {
      throw new ForbiddenError("Username already exists");
    }

    const hashedPassword = await hashPassword(password);

    const admin = await db.Admin.create({
      username,
      password: hashedPassword,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Admin registered successfully",
        data: {
          id: admin.id,
          username: admin.username,
        },
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    const { message, status } = customError(error);
    return NextResponse.json({ message }, { status });
  }
}
