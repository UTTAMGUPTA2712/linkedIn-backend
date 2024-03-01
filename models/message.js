'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class message extends Model {
    static associate(models) {
      message.belongsTo(models.user, {
        foreignKey: 'sender',
        as: 'sender_user',
      });
      message.belongsTo(models.chatroom, {
        foreignKey: 'chatroom_id',
        as: 'chatroom',
      });
    }
  }
  message.init({
    id: {
      allowNull: false,
      autoIncrement: true,
      primaryKey: true,
      type: DataTypes.INTEGER
    },
    sender: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'users',
        key: 'uuid',
      }
    },
    content: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notNull: {
          msg: "Content is required."
        },
        notEmpty: {
          msg: "Content is required."
        }
      }
    },
    chatroom_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'chatrooms',
        key: 'id',
      }
    },
  },
    {
      sequelize,
      paranoid: true,
      timestamps: true,
      underscored: true,
      modelName: "message",
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
      hooks: {
        afterCreate: (data, options) => {
          delete data.dataValues.id;
        }
      }
    });
  return message;
};