'use strict';
const {
  Model
} = require('sequelize');
const { encrypt_password } = require('../lib/utils');
module.exports = (sequelize, DataTypes) => {
  class user extends Model {
    static associate(models) {
    }
  }
  user.init({
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    uuid: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      unique: true,
      allowNull: false,
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
      validate: {
        notNull: {
          msg: "Name is required.",
        },
        notEmpty: {
          msg: "Name id is required.",
        },
      }
    },
    email: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
      validate: {
        isEmail: {
          msg: "Invalid email.",
        },
        notNull: {
          msg: "Email is required.",
        },
        notEmpty: {
          msg: "Email is required.",
        },
      },
    },
    password: {
      type: DataTypes.STRING(100),
      allowNull: false,
      validate: {
        notNull: {
          msg: "Password is required.",
        },
        notEmpty: {
          msg: "Password is required.",
        },
      },
      set: async (value) => {
        const password = await encrypt_password(value);
        this.setDataValue('password', password.hash);
      }
    },
    status: {
      type: DataTypes.ENUM("active", "inactive"),
      allowNull: false,
      defaultValue: "active",
      validate: {
        isIn: {
          args: [["active", "inactive"]],
          msg: "Invalid status.",
        },
        notNull: {
          msg: "Status is required.",
        },
        notEmpty: {
          msg: "Status is required.",
        },
      },
    },
    online: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      validate: {
        notNull: {
          msg: "Online is required.",
        },
        notEmpty: {
          msg: "Online is required.",
        },
        validate_boolean(value) {
          if (typeof value !== "boolean") {
            throw new Error("Invalid online.");
          }
        }
      },
    },
    user_type: {
      type: DataTypes.ENUM("admin", "user"),
      allowNull: false,
      defaultValue: "user",
      validate: {
        isIn: {
          args: [["user"]],
          msg: "Invalid user type.",
        },
        notNull: {
          msg: "User type is required.",
        },
        notEmpty: {
          msg: "User type is required.",
        },
      },
    },
  },
    {
      sequelize,
      paranoid: true,
      timestamps: true,
      underscored: true,
      modelName: "user",
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
      hooks: {
        // beforeCreate: async (data, options) => {
        //   const password = await encrypt_password(data.dataValues.password);
        //   data.dataValues.password = password.hash;
        // },
        afterCreate: (data, options) => {
          delete data.dataValues.id;
        }
      }
    });
  return user;
};