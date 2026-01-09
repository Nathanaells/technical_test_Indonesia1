import { NextResponse } from "next/server";
import db from "@/server/models";
import customError from "@/server/errorHandler/customError";

export async function GET() {
  try {
    const groups = await db.Groups.findAll({
      include: [
        {
          model: db.GroupItems,
          as: "groupItems",
          include: [
            {
              model: db.Options,
              as: "options",
              attributes: ["id", "label", "weight"],
            },
          ],
          attributes: ["id", "name", "weight"],
        },
      ],
      attributes: ["id", "name", "weight"],
      order: [
        ["id", "ASC"],
        [{ model: db.GroupItems, as: "groupItems" }, "id", "ASC"],
        [
          { model: db.GroupItems, as: "groupItems" },
          { model: db.Options, as: "options" },
          "id",
          "ASC",
        ],
      ],
    });

    return NextResponse.json(
      {
        success: true,
        data: {
          groups,
          summary: {
            totalGroups: groups.length,
            totalGroupItems: groups.reduce(
              (acc: number, group: any) =>
                acc + (group.groupItems?.length || 0),
              0
            ),
            totalOptions: groups.reduce(
              (acc: number, group: any) =>
                acc +
                (group.groupItems?.reduce(
                  (sum: number, item: any) => sum + (item.options?.length || 0),
                  0
                ) || 0),
              0
            ),
          },
        },
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    const { message, status } = customError(error);
    return NextResponse.json({ success: false, message }, { status });
  }
}
