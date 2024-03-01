'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class post extends Model {
    static associate(models) {
      post.belongsTo(models.user, {
        foreignKey: 'user_id',
        as: 'user',
      });
      post.hasMany(models.reaction, {
        foreignKey: 'post_id',
        as: 'reactions',
      });
    }
  }
  post.init({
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
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id',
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
    media: {
      type: DataTypes.ARRAY(DataTypes.STRING),
      validate: {
        isArrayOfStrings(value) {
          if (!Array.isArray(value) || value.some((item) => typeof item !== 'string')) {
            throw new Error('Media must be an array of strings');
          }
        }
      }
    },
    // reaction_data: {
    //   type: DataTypes.ARRAY(DataTypes.JSONB),
    //   validate: {
    //     isArrayOfObjects(value) {
    //       if (!Array.isArray(value)) {
    //         throw new Error('Reaction data must be an array');
    //       }
    //       value.forEach((item) => {
    //         if (typeof item !== 'object' || Object.keys(item).length !== 2 || !('reaction_type' in item) || !('count' in item)) {
    //           throw new Error('Each object in reaction data must have exactly two keys: reaction_type and count');
    //         }
    //       });
    //     }
    //   }
    // },
  },
    {
      sequelize,
      paranoid: true,
      timestamps: true,
      underscored: true,
      modelName: "post",
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
      hooks: {
        afterCreate: (data, options) => {
          delete data.dataValues.id;
        }
      }
    });
  return post;
};