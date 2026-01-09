import db from "../models/index";
import { Transaction } from "sequelize";
import { RiskStatus } from "../types/type";

const { Applications, ApplicationOptions, Options, GroupItems, Groups } = db;

interface CreateApplicationPayload {
  user_id: number;
  name: string;
  birth_place: string;
  birth_date: string;
  gender: "LAKI_LAKI" | "PEREMPUAN";
  address: string;
  post_code: string;
  option_ids: number[];
}

interface UpdateApplicationPayload {
  application_name: string;
  notes?: string;
  selected_options: number[];
}

interface CalculatedScore {
  total_score: number;
  risk_status: RiskStatus;
}

class ApplicationService {
  static async calculateScore(option_ids: number[]): Promise<CalculatedScore> {
    const options = await Options.findAll({
      where: {
        id: option_ids,
      },
      include: [
        {
          model: GroupItems,
          as: "groupItem",
          include: [
            {
              model: Groups,
              as: "group",
            },
          ],
        },
      ],
    });

    if (options.length === 0) {
      throw new Error("No valid options found");
    }

    const groupedScores: {
      [groupId: number]: { subtotal: number; weight: number };
    } = {};

    for (const option of options) {
      const optionWeight = option.weight || 0;
      const groupItemWeight = option.groupItem?.weight || 0;
      const groupId = option.groupItem?.group?.id;
      const groupWeight = option.groupItem?.group?.weight || 0;

      if (!groupId) continue;

      // Step 1: Hitung Item Score = (Bobot Item × Bobot Group Item) / 100
      const itemScore = (optionWeight * groupItemWeight) / 100;

      // Step 2: Kumpulkan per group
      if (!groupedScores[groupId]) {
        groupedScores[groupId] = {
          subtotal: 0,
          weight: groupWeight,
        };
      }

      groupedScores[groupId].subtotal += itemScore;
    }

    // Step 3: Kalikan dengan bobot group dan jumlahkan semua
    let total_score = 0;
    for (const groupId in groupedScores) {
      const { subtotal, weight } = groupedScores[groupId];
      const groupScore = subtotal * (weight / 100);
      total_score += groupScore;
    }

    let risk_status: RiskStatus;
    if (total_score < 55) {
      risk_status = RiskStatus.HIGH;
    } else if (total_score >= 55 && total_score <= 70) {
      risk_status = RiskStatus.MEDIUM;
    } else {
      risk_status = RiskStatus.LOW;
    }

    return {
      total_score: Math.round(total_score * 100) / 100,
      risk_status,
    };
  }

  static async createApplication(
    payload: CreateApplicationPayload
  ): Promise<any> {
    try {
      const now = new Date();
      const year = now.getFullYear();
      const month = String(now.getMonth() + 1).padStart(2, "0");
      const day = String(now.getDate()).padStart(2, "0");
      const hours = String(now.getHours()).padStart(2, "0");
      const minutes = String(now.getMinutes()).padStart(2, "0");
      const seconds = String(now.getSeconds()).padStart(2, "0");
      const application_no = `APP-${year}${month}${day}-${hours}${minutes}${seconds}`;

      let total_score = null;
      let risk_status = null;

      if (payload.option_ids && payload.option_ids.length > 0) {
        const calculated = await this.calculateScore(payload.option_ids);
        total_score = calculated.total_score;
        risk_status = calculated.risk_status;
      }

      // Create application
      const application = await Applications.create({
        user_id: payload.user_id,
        application_no: application_no,
        name: payload.name,
        birth_place: payload.birth_place,
        birth_date: payload.birth_date,
        gender: payload.gender,
        address: payload.address,
        post_code: payload.post_code,
        total_score: total_score,
        risk_status: risk_status,
      });

      // Create application options if provided
      if (payload.option_ids && payload.option_ids.length > 0) {
        const applicationOptionsData = payload.option_ids.map(
          (option_id: number) => ({
            application_id: application.id,
            option_id: option_id,
          })
        );

        await ApplicationOptions.bulkCreate(applicationOptionsData);
      }

      // Fetch complete application data with relations
      const result = await Applications.findByPk(application.id, {
        include: [
          {
            model: ApplicationOptions,
            as: "applicationOptions",
            include: [
              {
                model: Options,
                as: "option",
                include: [
                  {
                    model: GroupItems,
                    as: "groupItem",
                    include: [
                      {
                        model: Groups,
                        as: "group",
                      },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      });

      return result;
    } catch (error) {
      throw error;
    }
  }

  static async updateApplication(
    applicationId: number,
    payload: UpdateApplicationPayload
  ): Promise<any> {
    const transaction: Transaction = await db.sequelize.transaction();

    try {
      const application = await Applications.findByPk(applicationId);
      if (!application) {
        throw new Error("Application not found");
      }

      const updateData: any = {};
      if (payload.application_name)
        updateData.application_name = payload.application_name;
      if (payload.notes !== undefined) updateData.notes = payload.notes;

      if (payload.selected_options && payload.selected_options.length > 0) {
        const { total_score, risk_status } = await this.calculateScore(
          payload.selected_options
        );

        updateData.score = total_score;
        updateData.risk_status = risk_status;

        await ApplicationOptions.destroy({
          where: { application_id: applicationId },
          transaction,
        });

        const applicationOptionsData = payload.selected_options.map(
          (option_id: number) => ({
            application_id: applicationId,
            option_id: option_id,
          })
        );

        await ApplicationOptions.bulkCreate(applicationOptionsData, {
          transaction,
        });
      }

      await application.update(updateData, { transaction });
      await transaction.commit();

      const result = await Applications.findByPk(applicationId, {
        include: [
          {
            model: ApplicationOptions,
            as: "applicationOptions",
            include: [
              {
                model: Options,
                as: "option",
                include: [
                  {
                    model: GroupItems,
                    as: "groupItem",
                    include: [
                      {
                        model: Groups,
                        as: "group",
                      },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      });

      return result;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async getApplicationById(applicationId: number): Promise<any> {
    const application = await Applications.findByPk(applicationId, {
      include: [
        {
          model: ApplicationOptions,
          as: "applicationOptions",
          include: [
            {
              model: Options,
              as: "option",
              include: [
                {
                  model: GroupItems,
                  as: "groupItem",
                  include: [
                    {
                      model: Groups,
                      as: "group",
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    });

    if (!application) {
      throw new Error("Application not found");
    }

    return application;
  }

  static async getAllApplications(
    page: number = 1,
    limit: number = 10
  ): Promise<any> {
    const offset = (page - 1) * limit;

    const { rows, count } = await Applications.findAndCountAll({
      limit,
      offset,
      include: [
        {
          model: ApplicationOptions,
          as: "applicationOptions",
          include: [
            {
              model: Options,
              as: "option",
            },
          ],
        },
      ],
      order: [["createdAt", "DESC"]],
    });

    return {
      data: rows,
      pagination: {
        total: count,
        page,
        limit,
        totalPages: Math.ceil(count / limit),
      },
    };
  }

  static async deleteApplication(applicationId: number): Promise<void> {
    const transaction: Transaction = await db.sequelize.transaction();

    try {
      const application = await Applications.findByPk(applicationId);
      if (!application) {
        throw new Error("Application not found");
      }

      await application.destroy({ transaction });
      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }
}

export default ApplicationService;
