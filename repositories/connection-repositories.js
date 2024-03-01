const { connection } = require("../models");
const { sequelize } = require("../config/db-connection");
const { base_repository } = require("./base-repositories");
const { Op, Sequelize } = require("sequelize");

/**
 * Repository class for handling operations related to connections in the database.
 * Extends the base repository class.
 */
class connection_repository extends base_repository {
  /**
   * Array of columns to be returned when querying the connection repository.
   * @type {string[]}
   * @private
   */
  #returning_columns;

  /**
   * Constructor for connection_repository class.
   * @param {Object} payload - The payload containing database connection and model information.
   */
  constructor(payload) {
    super(payload);
    this.#returning_columns = [
      "uuid",
      "name",
      "email",
      "status",
      "password",
      "created_at",
      "updated_at",
      "deleted_at",
    ];
  }

  /**
   * Retrieves a paginated list of connections based on specified filters.
   * 
   * @param {Object} filters - The object containing filter criteria.
   * @param {string} filters.name - The name of the connection.
   * @param {string} filters.status - The status of the connection.
   * @param {string[]} filters.institute - The array of connection institute abbreviations.
   * @param {Object} options - Additional options for ordering and pagination.
   * @param {string} options.order_type - The order type for the returned list of connections (ascending or descending).
   * @param {string} options.order_column - The column name according to which ordering should take place.
   * @param {number} options.offset - The number of connections to skip before selecting records.
   * @param {number} options.limit - The total number of connections to be returned.
   * @param {boolean} archive - The soft delete option.
   * @returns {Promise<Object>} - A Promise that resolves to an object containing the filtered list of connections and the total count.
   */
  async get_filtered_connections({ name, connection_ids }, { order_type, order_column, offset, limit }, archive) {
    let criteria = {};
    let paranoid = true;
    const attributes = { exclude: ["id"] };
    const order = [[order_column, order_type]];

    if (name) criteria.name = { [Op.iLike]: `%${name}%` };
    if (connection_ids && connection_ids.length) criteria.uuid = { [Op.in]: connection_ids };
    if (archive && JSON.parse(archive)) paranoid = false;

    return this.find_and_count_all(criteria, [], offset, limit, order, paranoid, attributes);
  }
  /**
   * Creates a new connection in the database.
   * 
   * @param {Object} connection - The connection object to be created.
   * @param {Object} transaction - The transaction object for the operation.
   * @returns {Promise<Object>} - A Promise that resolves to the created connection object.
   */
  async create_connection(connection, transaction) {
    let options = {
      transaction,
    };

    return this.create(connection, options);
  }

  /**
   * Retrieves an connection from the database by ID.
   * 
   * @param {string} connection_id - The ID of the connection to retrieve.
   * @param {boolean} paranoid - The flag to indicate whether to include soft-deleted records.
   * @returns {Promise<Object>} - A Promise that resolves to the retrieved connection object.
   */
  async get_connection_by_id(connection_id, paranoid = true) {
    let criteria = { uuid: connection_id };
    const attributes = { exclude: ["id"] };

    return this.find_one(criteria, [], paranoid, attributes);
  }

  /**
   * Edits an existing connection in the database.
   * 
   * @param {string} connection_id - The ID of the connection to edit.
   * @param {Object} connection - The updated connection object.
   * @param {Object} transaction - The transaction object for the operation.
   * @returns {Promise<Array>} - A Promise that resolves to an array containing the number of affected rows and the edited connection object.
   */
  async edit_connection(connection_id, connection, transaction) {
    let criteria = { uuid: connection_id };

    return this.update(criteria, connection, [], transaction, this.#returning_columns);
  };

  /**
   * Soft deletes an connection in the database.
   * 
   * @param {string} connection_id - The ID of the connection to archive.
   * @param {Object} transaction - The transaction object for the operation.
   * @returns {Promise<Array>} - A Promise that resolves to an array containing the number of affected rows and the archived connection object.
   */
  async archive_connection(connection_id, transaction) {
    let criteria = { uuid: connection_id };

    return this.destroy(criteria, false, [], transaction, this.#returning_columns);
  }

  /**
   * Restores a soft-deleted connection in the database.
   * 
   * @param {string} connection_id - The ID of the connection to restore.
   * @param {Object} transaction - The transaction object for the operation.
   * @returns {Promise<Array>} - A Promise that resolves to an array containing the number of affected rows and the restored connection object.
   */
  async restore_connection(connection_id, transaction) {
    let criteria = { uuid: connection_id };

    return this.restore(criteria, [], transaction, this.#returning_columns);
  }

  /**
   * Retrieves all column names for the connection model.
   * @returns {Promise<Array>} - A Promise that resolves to an array containing all column names for the connection model.
   */
  async all_columns() {
    return this.all_columns_name();
  }
}

module.exports = {
  connection_repository_obj: new connection_repository({
    db_connection: sequelize,
    model: connection,
  }),
};
