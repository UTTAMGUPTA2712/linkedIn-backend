'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class reaction extends Model {
    static associate(models) {
      reaction.belongsTo(models.user, {
        foreignKey: 'user_id',
        as: 'user',
      });
      reaction.belongsTo(models.post, {
        foreignKey: 'post_id',
        as: 'post',
      });
    }
  }
  reaction.init({
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    user_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'users',
        key: 'uuid',
      }
    },
    post_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'posts',
        key: 'id',
      }
    },
    type: {
      type: DataTypes.ENUM("like", "love", "haha", "wow", "sad", "angry"),
      allowNull: false,
      validate: {
        notNull: {
          msg: "Type is required."
        },
        notEmpty: {
          msg: "Type is required."
        },
        isIn: {
          args: [["like", "love", "haha", "wow", "sad", "angry"]],
          msg: "Invalid reaction type."
        }
      }
    },
  },
    {
      sequelize,
      paranoid: true,
      timestamps: true,
      underscored: true,
      modelName: "reaction",
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
      // indexes: [
      //   {
      //     unique: true,
      //     fields: ['user_id', 'post_id']
      //   }
      // ],
      hooks: {
        afterCreate: (data, options) => {
          delete data.dataValues.id;
        }
      }
    });
  return reaction;
};