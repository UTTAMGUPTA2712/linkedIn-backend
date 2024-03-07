const { chatroom } = require("../models");
const { sequelize } = require("../config/db-connection");
const { base_repository } = require("./base-repositories");
const { Op, Sequelize } = require("sequelize");

/**
 * Repository class for handling operations related to chatrooms in the database.
 * Extends the base repository class.
 */
class chatroom_repository extends base_repository {
  /**
   * Array of columns to be returned when querying the chatroom repository.
   * @type {string[]}
   * @private
   */
  #returning_columns;

  /**
   * Constructor for chatroom_repository class.
   * @param {Object} payload - The payload containing database connection and model information.
   */
  constructor(payload) {
    super(payload);
    this.#returning_columns = [
      "uuid",
      "name",
      "description",
      "profile_image",
      "type",
      "created_at",
      "updated_at",
      "deleted_at",
    ];
  }

  /**
   * Retrieves a paginated list of chatrooms based on specified filters.
   * 
   * @param {Object} filters - The object containing filter criteria.
   * @param {string} filters.name - The name of the chatroom.
   * @param {string} filters.status - The status of the chatroom.
   * @param {string[]} filters.institute - The array of chatroom institute abbreviations.
   * @param {Object} options - Additional options for ordering and pagination.
   * @param {string} options.order_type - The order type for the returned list of chatrooms (ascending or descending).
   * @param {string} options.order_column - The column name according to which ordering should take place.
   * @param {number} options.offset - The number of chatrooms to skip before selecting records.
   * @param {number} options.limit - The total number of chatrooms to be returned.
   * @param {boolean} archive - The soft delete option.
   * @returns {Promise<Object>} - A Promise that resolves to an object containing the filtered list of chatrooms and the total count.
   */
  async get_filtered_chatrooms({ name, chatroom_ids }, { order_type, order_column, offset, limit }, archive) {
    let criteria = {};
    let paranoid = true;
    const attributes = { exclude: ["id"] };
    const order = [[order_column, order_type]];

    if (name) criteria.name = { [Op.iLike]: `%${name}%` };
    if (chatroom_ids && chatroom_ids.length) criteria.uuid = { [Op.in]: chatroom_ids };
    if (archive && JSON.parse(archive)) paranoid = false;

    return this.find_and_count_all(criteria, [], offset, limit, order, paranoid, attributes);
  }

  /**
   * Creates a new chatroom in the database.
   * 
   * @param {Object} chatroom - The chatroom object to be created.
   * @param {Object} transaction - The transaction object for the operation.
   * @returns {Promise<Object>} - A Promise that resolves to the created chatroom object.
   */
  async create_chatroom(chatroom, transaction) {
    let options = {
      transaction,
    };

    return this.create(chatroom, options);
  }

  /**
   * Retrieves an chatroom from the database by ID.
   * 
   * @param {string} chatroom_id - The ID of the chatroom to retrieve.
   * @param {boolean} paranoid - The flag to indicate whether to include soft-deleted records.
   * @returns {Promise<Object>} - A Promise that resolves to the retrieved chatroom object.
   */
  async get_chatroom_by_id(chatroom_id, paranoid = true) {
    let criteria = { uuid: chatroom_id };
    const attributes = { exclude: ["id"] };

    return this.find_one(criteria, [], paranoid, attributes);
  }

  /**
   * Edits an existing chatroom in the database.
   * 
   * @param {string} chatroom_id - The ID of the chatroom to edit.
   * @param {Object} chatroom - The updated chatroom object.
   * @param {Object} transaction - The transaction object for the operation.
   * @returns {Promise<Array>} - A Promise that resolves to an array containing the number of affected rows and the edited chatroom object.
   */
  async edit_chatroom(chatroom_id, chatroom, transaction) {
    let criteria = { uuid: chatroom_id };

    return this.update(criteria, chatroom, [], transaction, this.#returning_columns);
  };

  /**
   * Soft deletes an chatroom in the database.
   * 
   * @param {string} chatroom_id - The ID of the chatroom to archive.
   * @param {Object} transaction - The transaction object for the operation.
   * @returns {Promise<Array>} - A Promise that resolves to an array containing the number of affected rows and the archived chatroom object.
   */
  async archive_chatroom(chatroom_id, transaction) {
    let criteria = { uuid: chatroom_id };

    return this.destroy(criteria, false, [], transaction, this.#returning_columns);
  }

  /**
   * Restores a soft-deleted chatroom in the database.
   * 
   * @param {string} chatroom_id - The ID of the chatroom to restore.
   * @param {Object} transaction - The transaction object for the operation.
   * @returns {Promise<Array>} - A Promise that resolves to an array containing the number of affected rows and the restored chatroom object.
   */
  async restore_chatroom(chatroom_id, transaction) {
    let criteria = { uuid: chatroom_id };

    return this.restore(criteria, [], transaction, this.#returning_columns);
  }

  /**
   * Retrieves all column names for the chatroom model.
   * @returns {Promise<Array>} - A Promise that resolves to an array containing all column names for the chatroom model.
   */
  async all_columns() {
    return this.all_columns_name();
  }
}

module.exports = {
  chatroom_repository_obj: new chatroom_repository({
    db_connection: sequelize,
    model: chatroom,
  }),
};
