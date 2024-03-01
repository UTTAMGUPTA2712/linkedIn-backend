require("dotenv").config();

module.exports = {
  "local": {
    "username": process.env.POSTGRES_USER,
    "password": process.env.POSTGRES_PASSWORD,
    "database": process.env.POSTGRES_DB,
    "host": process.env.DATABASE_HOST,
    "dialect": "postgres",
    "seederStorage": "sequelize",
    "logging": false, // Replace as per requirement. false: for hiding DB query show in console. Default is true to show log 
    "define": {
      "underscored": true,
    },
  },
  "test": {
    "username": process.env.POSTGRES_USER,
    "password": process.env.POSTGRES_PASSWORD,
    "database": "db-test",
    "host": process.env.DATABASE_HOST,
    "dialect": "postgres",
    "seederStorage": "sequelize",
    "logging": false, // Replace as per requirement. false: for hiding DB query show in console. Default is true to show log 
    "define": {
      "underscored": true,
    },
  },
  "development": {
    "username": process.env.POSTGRES_USER,
    "password": process.env.POSTGRES_PASSWORD,
    "database": process.env.POSTGRES_DB,
    "host": process.env.DATABASE_HOST,
    "dialect": "postgres",
    "seederStorage": "sequelize",
    "logging": false, // Replace as per requirement. false: for hiding DB query show in console. Default is true to show log 
    "define": {
      "underscored": true,
    },
  },
  "production": {
    "username": process.env.POSTGRES_USER,
    "password": process.env.POSTGRES_PASSWORD,
    "database": process.env.POSTGRES_DB,
    "host": process.env.DATABASE_HOST,
    "dialect": "postgres",
    "seederStorage": "sequelize",
    "logging": false, // Replace as per requirement. false: for hiding DB query show in console. Default is true to show log 
    "define": {
      "underscored": true,
    },
  }
};
