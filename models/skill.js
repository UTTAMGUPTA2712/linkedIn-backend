'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class skill extends Model {
    static associate(models) {
      skill.belongsTo(models.profile, {
        foreignKey: 'profile_id',
        as: 'profile',
      });
    }
  }
  skill.init({
    id: {
      allowNull: false,
      autoIncrement: true,
      primaryKey: true,
      type: DataTypes.INTEGER
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notNull: {
          msg: "Name is required."
        },
        notEmpty: {
          msg: "Name is required."
        }
      }
    },
    proficiency: {
      type: DataTypes.ENUM('beginner', 'intermediate', 'expert'),
      allowNull: false,
      validate: {
        notNull: {
          msg: "Proficiency is required."
        },
        notEmpty: {
          msg: "Proficiency is required."
        },
        isIn: {
          args: [['beginner', 'intermediate', 'expert']],
          msg: "Invalid proficiency level."
        }
      }
    },
    description: {
      type: DataTypes.STRING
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
      modelName: "skill",
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
      hooks: {
        afterCreate: (data, options) => {
          delete data.dataValues.id;
        }
      }
    });
  return skill;
};