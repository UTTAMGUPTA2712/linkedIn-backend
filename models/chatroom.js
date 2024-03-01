'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class chatroom extends Model {
    static associate(models) {
      chatroom.belongsTo(models.user, {
        foreignKey: 'admin_ids',
        as: 'admin',
      });
      chatroom.belongsToMany(models.user, {
        through: models['chatroom-users'],
        as: 'users',
      });
      chatroom.hasMany(models.message, {
        foreignKey: 'chatroom_id',
        as: 'messages',
      });
    }
  }
  chatroom.init({
    id: {
      allowNull: false,
      autoIncrement: true,
      primaryKey: true,
      type: DataTypes.INTEGER
    },
    uuid: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      allowNull: false,
      unique: true,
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
    description: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notNull: {
          msg: "Description is required."
        },
        notEmpty: {
          msg: "Description is required."
        }
      }
    },
    profile_image: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    type: {
      type: DataTypes.ENUM('single', 'group'),
      allowNull: false,
      validate: {
        notNull: {
          msg: "Type is required."
        },
        notEmpty: {
          msg: "Type is required."
        },
        isIn: {
          args: [['single', 'group']],
          msg: "Type must be either 'single' or 'group'"
        }
      }
    },
    admin_ids: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id',
      }
    },
  },
    {
      sequelize,
      paranoid: true,
      timestamps: true,
      underscored: true,
      modelName: "chatroom",
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
      hooks: {
        afterCreate: (data, options) => {
          delete data.dataValues.id;
        }
      }
    });
  return chatroom;
};