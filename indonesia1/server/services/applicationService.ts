import db from "../models/index";
import { Transaction } from "sequelize";
import { Gender, RiskStatus } from "../types/type";

const { Applications, ApplicationOptions, Options, GroupItems, Groups } = db;

interface CreateApplicationPayload {
  name: string;
  birth_place: string;
  birth_date: Date;
  gender: Gender;
  address: string;
  post_code: string;
  option_ids: number[];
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

    let total_score = 0;

    for (const option of options) {
      const optionWeight = option.weight || 0;
      const groupItemWeight = option.groupItem?.weight || 0;
      const groupWeight = option.groupItem?.group?.weight || 0;

      const weighted_score =
        (optionWeight * groupItemWeight * groupWeight) / 100;
      total_score += weighted_score;
    }

    let risk_status: RiskStatus;
    if (total_score < 30) {
      risk_status = RiskStatus.LOW;
    } else if (total_score >= 30 && total_score < 70) {
      risk_status = RiskStatus.MEDIUM;
    } else {
      risk_status = RiskStatus.HIGH;
    }

    return {
      total_score,
      risk_status,
    };
  }

  static async createApplication(
    payload: CreateApplicationPayload
  ): Promise<any> {
    const transaction: Transaction = await db.sequelize.transaction();

    try {
      if (!payload.option_ids || payload.option_ids.length === 0) {
        throw new Error("At least one option must be selected");
      }

      const { total_score, risk_status } = await this.calculateScore(
        payload.option_ids
      );

      // 3. Create application (application_no akan di-generate oleh afterCreate hook)
      const application = await Applications.create(
        {
          name: payload.name,
          birth_place: payload.birth_place,
          birth_date: payload.birth_date,
          gender: payload.gender,
          address: payload.address,
          post_code: payload.post_code,
          total_score,
          risk_status,
        },
        { transaction }
      );

      // 4. Create application_options (junction table entries)
      const applicationOptionsData = payload.option_ids.map((option_id) => ({
        application_id: application.id,
        option_id: option_id,
      }));

      await ApplicationOptions.bulkCreate(applicationOptionsData, {
        transaction,
      });

      // 5. Update application_no BEFORE commit (inside transaction)
      application.application_no = `APP-${application.id
        .toString()
        .padStart(6, "0")}`;
      await application.save({ transaction });

      // 6. Commit transaction
      await transaction.commit();

      // 7. Fetch the complete application with relations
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
      // Rollback transaction jika ada error
      await transaction.rollback();
      throw error;
    }
  }

  static async updateApplication(
    applicationId: number,
    payload: Partial<CreateApplicationPayload>
  ): Promise<any> {
    const transaction: Transaction = await db.sequelize.transaction();

    try {
      const application = await Applications.findByPk(applicationId);
      if (!application) {
        throw new Error("Application not found");
      }

      // 2. Update application data if provided
      const updateData: any = {};
      if (payload.name) updateData.name = payload.name;
      if (payload.birth_place) updateData.birth_place = payload.birth_place;
      if (payload.birth_date) updateData.birth_date = payload.birth_date;
      if (payload.gender) updateData.gender = payload.gender;
      if (payload.address) updateData.address = payload.address;
      if (payload.post_code) updateData.post_code = payload.post_code;

      // 3. If option_ids provided, recalculate score and update options
      if (payload.option_ids && payload.option_ids.length > 0) {
        const { total_score, risk_status } = await this.calculateScore(
          payload.option_ids
        );

        updateData.total_score = total_score;
        updateData.risk_status = risk_status;

        // Delete old application_options
        await ApplicationOptions.destroy({
          where: { application_id: applicationId },
          transaction,
        });

        // Create new application_options
        const applicationOptionsData = payload.option_ids.map((option_id) => ({
          application_id: applicationId,
          option_id: option_id,
        }));

        await ApplicationOptions.bulkCreate(applicationOptionsData, {
          transaction,
        });
      }

      // 4. Update application
      await application.update(updateData, { transaction });

      // 5. Commit transaction
      await transaction.commit();

      // 6. Fetch updated application with relations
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
      // Rollback transaction jika ada error
      await transaction.rollback();
      throw error;
    }
  }

  /**
   * Get application by ID with all relations
   */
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

  /**
   * Get all applications with pagination
   */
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

  /**
   * Delete application (akan cascade delete application_options juga)
   */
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
