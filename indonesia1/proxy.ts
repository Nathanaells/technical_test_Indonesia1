import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

export async function proxy(req: NextRequest) {
  try {
    const path = req.nextUrl.pathname;

    const publicPaths = [
      "/api/auth/login",
      "/api/auth/register",
      "/api/options",
    ];

    const isPublic = publicPaths.some((publicPath) =>
      path.startsWith(publicPath)
    );

    if (isPublic) {
      return NextResponse.next();
    }

    const protectedPaths = ["/api/applications"];

    if (path.startsWith("/api")) {
      const isProtected = protectedPaths.some((protectedPath) =>
        path.startsWith(protectedPath)
      );

      if (isProtected) {
        const cookieStore = await cookies();
        const userId = cookieStore.get("user_id");

        if (!userId) {
          return NextResponse.json(
            { success: false, message: "Unauthorized - Please login" },
            { status: 401 }
          );
        }

        const newHeaders = new Headers(req.headers);
        newHeaders.set("x-user-id", userId.value);

        const response = NextResponse.next({
          headers: newHeaders,
        });

        return response;
      }
    }

    return NextResponse.next();
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error ? error.message : "Internal Server Error",
      },
      { status: 500 }
    );
  }
}
