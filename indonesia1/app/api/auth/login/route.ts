import {
  BadRequest,
  UnauthorizedError,
} from "@/server/errorHandler/classError";
import customError from "@/server/errorHandler/customError";
import { comparePassword } from "@/server/helpers/bcrypt";
import { signToken } from "@/server/helpers/jwt";
import { ILoginBody } from "@/server/types/type";
import { NextRequest, NextResponse } from "next/server";
import db from "@/server/models";

export async function POST(req: NextRequest) {
  try {
    const body: ILoginBody = await req.json();

    if (!body.username || !body.password) {
      throw new BadRequest("Username and password are required");
    }

    const admin = await db.Admin.findOne({
      where: { username: body.username },
    });

    if (!admin) {
      throw new UnauthorizedError("Invalid username/password");
    }

    const isValidPassword = await comparePassword(
      body.password,
      admin.password as string
    );

    if (!isValidPassword) {
      throw new UnauthorizedError("Invalid username/password");
    }

    const access_token = signToken({
      username: admin.username,
      userId: admin.id,
    });

    console.log("Generated access_token:", access_token);

    return NextResponse.json({
      success: true,
      message: "Login successful",
      data: {
        access_token,
        admin: {
          id: admin.id,
          username: admin.username,
        },
      },
    });
  } catch (error: unknown) {
    console.log(error);
    const { message, status } = customError(error);
    return NextResponse.json({ message }, { status });
  }
}
