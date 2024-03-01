'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class education extends Model {
    static associate(models) {
      education.belongsTo(models.profile, {
        foreignKey: 'profile_id',
        as: 'profile',
      });
    }
  }
  education.init({
    id: {
      allowNull: false,
      autoIncrement: true,
      primaryKey: true,
      type: DataTypes.INTEGER
    },
    institute_name: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    degree: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    field_of_study: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    start_date: {
      type: DataTypes.DATE,
      allowNull: true,
      validate: {
        isDate: {
          msg: "Start date must be a valid date"
        }
      }
    },
    end_date: {
      type: DataTypes.DATE,
      allowNull: true,
      validate: {
        isDate: {
          msg: "End date must be a valid date"
        },
        validate_end_date(value) {
          if (value < this.start_date) {
            throw new Error("End date must be greater than start date");
          }
        }
      }
    },
    grade: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    profile_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'profiles',
        key: 'id',
      }
    },
  },
    {
      sequelize,
      paranoid: true,
      timestamps: true,
      underscored: true,
      modelName: "education",
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
      hooks: {
        afterCreate: (data, options) => {
          delete data.dataValues.id;
        }
      }
    });
  return education;
};