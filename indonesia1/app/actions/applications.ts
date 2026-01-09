"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function createApplicationAction(data: {
  application_name: string;
  notes?: string;
  selected_options: number[];
}) {
  const cookieStore = await cookies();
  const userId = cookieStore.get("user_id");

  if (!userId) {
    return { success: false, message: "Unauthorized" };
  }

  try {
    const response = await fetch(
      `${
        process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"
      }/api/applications`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          user_id: parseInt(userId.value),
          application_name: data.application_name,
          notes: data.notes,
          selected_options: data.selected_options,
        }),
      }
    );

    const result = await response.json();

    if (!response.ok) {
      return {
        success: false,
        message: result.message || "Failed to create application",
      };
    }

    revalidatePath("/home");
    return { success: true, data: result.data };
  } catch (error) {
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to create application",
    };
  }
}

export async function updateApplicationAction(
  id: number,
  data: {
    application_name: string;
    notes?: string;
    selected_options: number[];
  }
) {
  const cookieStore = await cookies();
  const userId = cookieStore.get("user_id");

  if (!userId) {
    return { success: false, message: "Unauthorized" };
  }

  try {
    const response = await fetch(
      `${
        process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"
      }/api/applications/${id}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          application_name: data.application_name,
          notes: data.notes,
          selected_options: data.selected_options,
        }),
      }
    );

    const result = await response.json();

    if (!response.ok) {
      return {
        success: false,
        message: result.message || "Failed to update application",
      };
    }

    revalidatePath("/home");
    revalidatePath(`/home/applications/${id}`);
    return { success: true, data: result.data };
  } catch (error) {
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to update application",
    };
  }
}

export async function deleteApplicationAction(id: number) {
  const cookieStore = await cookies();
  const userId = cookieStore.get("user_id");

  if (!userId) {
    return { success: false, message: "Unauthorized" };
  }

  try {
    const response = await fetch(
      `${
        process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"
      }/api/applications/${id}`,
      {
        method: "DELETE",
      }
    );

    const result = await response.json();

    if (!response.ok) {
      return {
        success: false,
        message: result.message || "Failed to delete application",
      };
    }

    revalidatePath("/home");
    return { success: true, message: "Application deleted successfully" };
  } catch (error) {
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to delete application",
    };
  }
}

export async function getApplicationsAction() {
  const cookieStore = await cookies();
  const userId = cookieStore.get("user_id");

  if (!userId) {
    redirect("/login");
  }

  try {
    const response = await fetch(
      `${
        process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"
      }/api/applications`,
      {
        cache: "no-store",
      }
    );

    const result = await response.json();

    if (!response.ok) {
      return { success: false, data: [] };
    }

    return { success: true, data: result.data };
  } catch (error) {
    return { success: false, data: [] };
  }
}

export async function getApplicationDetailAction(id: number) {
  const cookieStore = await cookies();
  const userId = cookieStore.get("user_id");

  if (!userId) {
    redirect("/login");
  }

  try {
    const response = await fetch(
      `${
        process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"
      }/api/applications/${id}`,
      {
        cache: "no-store",
      }
    );

    const result = await response.json();

    if (!response.ok) {
      return { success: false, data: null };
    }

    return { success: true, data: result.data };
  } catch (error) {
    return { success: false, data: null };
  }
}

export async function getOptionsAction() {
  try {
    const response = await fetch(
      `${
        process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"
      }/api/options`,
      {
        cache: "force-cache",
      }
    );

    const result = await response.json();

    if (!response.ok) {
      return { success: false, data: null };
    }

    return { success: true, data: result.data };
  } catch (error) {
    return { success: false, data: null };
  }
}
