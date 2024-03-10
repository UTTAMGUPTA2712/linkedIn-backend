const { user } = require("../models");
const { sequelize } = require("../config/db-connection");
const { base_repository } = require("./base-repositories");
const { Op, Sequelize } = require("sequelize");

/**
 * Repository class for handling operations related to users in the database.
 * Extends the base repository class.
 */
class user_repository extends base_repository {
  /**
   * Array of columns to be returned when querying the user repository.
   * @type {string[]}
   * @private
   */
  #returning_columns;

  /**
   * Constructor for user_repository class.
   * @param {Object} payload - The payload containing database connection and model information.
   */
  constructor(payload) {
    super(payload);
    this.#returning_columns = [
      "uuid",
      "name",
      "email",
      "password",
      "status",
      "online",
      "user_type",
      "created_at",
      "updated_at",
      "deleted_at",
    ];
  }

  /**
   * Retrieves a paginated list of users based on specified filters.
   * 
   * @param {Object} filters - The object containing filter criteria.
   * @param {string} filters.name - The name of the user.
   * @param {string} filters.status - The status of the user.
   * @param {string[]} filters.institute - The array of user institute abbreviations.
   * @param {Object} options - Additional options for ordering and pagination.
   * @param {string} options.order_type - The order type for the returned list of users (ascending or descending).
   * @param {string} options.order_column - The column name according to which ordering should take place.
   * @param {number} options.offset - The number of users to skip before selecting records.
   * @param {number} options.limit - The total number of users to be returned.
   * @param {boolean} archive - The soft delete option.
   * @returns {Promise<Object>} - A Promise that resolves to an object containing the filtered list of users and the total count.
   */
  async get_filtered_users({ name, user_ids }, { order_type, order_column, offset, limit }, archive) {
    let criteria = {};
    let paranoid = true;
    const attributes = { exclude: ["id"] };
    const order = [[order_column, order_type]];

    if (name) criteria.name = { [Op.iLike]: `%${name}%` };
    if (user_ids && user_ids.length) criteria.uuid = { [Op.in]: user_ids };
    if (archive && JSON.parse(archive)) paranoid = false;

    return this.find_and_count_all(criteria, [], offset, limit, order, paranoid, attributes);
  }

  /**
   * Creates a new user in the database.
   * 
   * @param {Object} user - The user object to be created.
   * @param {Object} transaction - The transaction object for the operation.
   * @returns {Promise<Object>} - A Promise that resolves to the created user object.
   */
  async create_user(user, transaction) {
    console.log('user: ', user);
    let options = {
      transaction,
    };

    return this.create(user, options);
  }

  /**
   * Retrieves an user from the database by ID.
   * 
   * @param {string} user_id - The ID of the user to retrieve.
   * @param {boolean} paranoid - The flag to indicate whether to include soft-deleted records.
   * @returns {Promise<Object>} - A Promise that resolves to the retrieved user object.
   */
  async get_user_by_id(user_id, paranoid = true) {
    let criteria = { uuid: user_id };
    const attributes = { exclude: ["id"] };

    return this.find_one(criteria, [], paranoid, attributes);
  }

  /**
   * Retrieves an user from the database by email.
   *  
   * @param {string} email - The email of the user to retrieve.
   * @param {boolean} paranoid - The flag to indicate whether to include soft-deleted records.
   * @returns {Promise<Object>} - A Promise that resolves to the retrieved user object.
   */
  async get_user_by_email(email, paranoid = true) {
    let criteria = { email };
    const attributes = { exclude: ["id"] };

    return this.find_one(criteria, [], paranoid, attributes);
  }

  /**
   * Edits an existing user in the database.
   * 
   * @param {string} user_id - The ID of the user to edit.
   * @param {Object} user - The updated user object.
   * @param {Object} transaction - The transaction object for the operation.
   * @returns {Promise<Array>} - A Promise that resolves to an array containing the number of affected rows and the edited user object.
   */
  async edit_user(user_id, user, transaction) {
    let criteria = { uuid: user_id };

    return this.update(criteria, user, [], transaction, this.#returning_columns);
  };

  /**
   * Soft deletes an user in the database.
   * 
   * @param {string} user_id - The ID of the user to archive.
   * @param {Object} transaction - The transaction object for the operation.
   * @returns {Promise<Array>} - A Promise that resolves to an array containing the number of affected rows and the archived user object.
   */
  async archive_user(user_id, transaction) {
    let criteria = { uuid: user_id };

    return this.destroy(criteria, false, [], transaction, this.#returning_columns);
  }

  /**
   * Restores a soft-deleted user in the database.
   * 
   * @param {string} user_id - The ID of the user to restore.
   * @param {Object} transaction - The transaction object for the operation.
   * @returns {Promise<Array>} - A Promise that resolves to an array containing the number of affected rows and the restored user object.
   */
  async restore_user(user_id, transaction) {
    let criteria = { uuid: user_id };

    return this.restore(criteria, [], transaction, this.#returning_columns);
  }

  /**
   * Retrieves all column names for the user model.
   * @returns {Promise<Array>} - A Promise that resolves to an array containing all column names for the user model.
   */
  async all_columns() {
    return this.all_columns_name();
  }
}

module.exports = {
  user_repository_obj: new user_repository({
    db_connection: sequelize,
    model: user,
  }),
};
