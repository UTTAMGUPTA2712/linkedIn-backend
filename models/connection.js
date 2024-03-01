'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class connection extends Model {
    static associate(models) {
      connection.belongsTo(models.user, {
        foreignKey: 'sender',
        as: 'sender_user',
      });
      connection.belongsTo(models.user, {
        foreignKey: 'reciever',
        as: 'reciever_user',
      });
    }
  }
  connection.init({
    id: {
      allowNull: false,
      autoIncrement: true,
      primaryKey: true,
      type: DataTypes.INTEGER
    },
    uuid: {
      type: DataTypes.STRING,
      defaultValue: () => {
        if (this.sender < this.reciever) {
          return this.sender + this.reciever
        } else {
          return this.reciever + this.sender
        }
      },
      unique: true,
      allowNull: false,
    },
    sender: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'users',
        key: 'uuid',
      }
    },
    reciever: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'users',
        key: 'uuid',
      }
    },
    status: {
      type: DataTypes.ENUM("pending", "accepted", "blocked"),
      allowNull: false,
      defaultValue: "pending",
      validate: {
        notNull: {
          msg: "Status is required."
        },
        notEmpty: {
          msg: "Status is required."
        },
        isIn: {
          args: [["pending", "accepted", "blocked"]],
          msg: "Status must be one of 'pending', 'accepted', 'blocked'"
        }
      }
    },
  },
    {
      sequelize,
      paranoid: true,
      timestamps: true,
      underscored: true,
      modelName: "connection",
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
      hooks: {
        afterCreate: (data, options) => {
          delete data.dataValues.id;
        }
      }
    });
  return connection;
};