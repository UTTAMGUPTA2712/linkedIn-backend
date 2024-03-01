'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class chatroomusers extends Model {
    static associate(models) {
      chatroomusers.belongsTo(models.chatroom, {
        foreignKey: 'chatroom_id',
        as: 'chatroom',
      });
      chatroomusers.belongsTo(models.user, {
        foreignKey: 'user_id',
        as: 'user',
      });
    }
  }
  chatroomusers.init({
    id: {
      allowNull: false,
      autoIncrement: true,
      primaryKey: true,
      type: DataTypes.INTEGER
    },
    chatroom_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'chatrooms',
        key: 'id',
      }
    },
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id',
      }
    }
  }, {
    sequelize,
    paranoid: true,
    timestamps: true,
    underscored: true,
    modelName: "chatroom-users",
    createdAt: "created_at",
    updatedAt: "updated_at",
    deletedAt: "deleted_at",
    hooks: {
      afterCreate: (data, options) => {
        delete data.dataValues.id;
      }
    }
  });
  return chatroomusers;
};