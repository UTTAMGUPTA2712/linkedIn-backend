'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class profiles extends Model {
    static associate(models) {
      profiles.belongsTo(models.user, {
        foreignKey: 'user_id',
        as: 'user',
      });
      profiles.hasMany(models.skill, {
        foreignKey: 'profile_id',
        as: 'skills',
      });
      profiles.hasMany(models.education, {
        foreignKey: 'profile_id',
        as: 'educations',
      });
    }
  }
  profiles.init({
    id: {
      allowNull: false,
      autoIncrement: true,
      primaryKey: true,
      type: DataTypes.INTEGER
    },
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id',
      }
    },
    summary: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    job_title: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    industry: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    location: {
      type: DataTypes.STRING,
      allowNull: false,
    },
  },
    {
      sequelize,
      paranoid: true,
      timestamps: true,
      underscored: true,
      modelName: "profile",
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
      hooks: {
        afterCreate: (data, options) => {
          delete data.dataValues.id;
        }
      }
    });
  return profiles;
};