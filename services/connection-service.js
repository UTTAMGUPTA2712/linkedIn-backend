const { connection_repository_obj } = require("../repositories/connection-repositories");
const { transaction_repository_obj } = require("../repositories/transaction-repositories");
const { find_paginated } = require("../lib/utils");

/**
 * Validates and adjusts query parameters for filtering connections.
 * 
 * @param {Object} payload - The request payload containing query parameters.
 * @param {Object} payload.query - The request query parameters.
 * @returns {Object} - The modified payload with validated query parameters.
 */
exports.validating_query_parameters = async (payload) => {
  let { archive = false, connection_ids = [], order, order_column } = payload.query;

  // Convert archive string to a boolean
  if (archive === "true" || archive === true) payload.query.archive = true;
  else payload.query.archive = false;

  // Validate connection_ids as an array
  if (connection_ids && typeof connection_ids === "string") {
    connection_ids = connection_ids.split(",");
    payload.query.connection_ids = connection_ids;
  } else if (connection_ids && !Array.isArray(connection_ids)) {
    payload.query.connection_ids = [];
  }
  // Check order asc or desc. If not valid set to default
  if (order && !(order.toLowerCase() === "asc" || order.toLowerCase() === "desc")) payload.query.order = "";

  // Check order column name exist or not. If not exist set to default
  const columns = await connection_repository_obj.all_columns();
  if (order_column && !columns[order_column]) payload.query.order_column = "";

  return payload;
};

/**
 * Retrieve a list of connections from the database based on specified filters.
 * 
 * @param {Object} payload - The request payload containing query parameters.
 * @param {Object} payload.query - The request query parameters.
 * @returns {Promise<Object>} - A Promise that resolves to an object containing the filtered list of connections and the total count.
 */
exports.get_filtered_connections = async (payload) => {
  payload = await this.validating_query_parameters(payload);
  let { name = "", connection_ids = [], archive = false, page = 1, limit = 10, order, order_column } = payload.query;

  let options = find_paginated(page, limit);
  let offset = options.offset;
  limit = options.limit;

  let order_type = order || "DESC";
  order_column = order_column || "updated_at";
  let response = await connection_repository_obj.get_filtered_connections({ name, connection_ids }, { order_type, order_column, offset, limit }, archive);
  // response.total = response.count;
  // if (response.count === 0) {
  //   let total = await connection_repository_obj.find_one();
  //   total ? total = 1 : total = 0;
  //   response.total = total;
  // }
  response.per_page = limit;
  response.current_page = options.page + 1;
  return response;
};

/**
 * Creates a new connection in the database.
 * 
 * @param {Object} payload - The request payload containing the connection object in the body.
 * @param {Object} payload.body - The request body containing the connection object.
 * @returns {Promise<Object>} - A Promise that resolves to the created connection object.
 */
exports.create_connection = async (payload) => {
  const connection = payload.body;
  const transaction = await transaction_repository_obj.start_transaction();
  try {
    const response = await connection_repository_obj.create_connection(connection, transaction);

    // Commit the transaction after successful creation
    await transaction_repository_obj.commit_transaction(transaction);

    return response;
  } catch (err) {
    // Rollback the transaction in case of an error
    await transaction_repository_obj.rollback_transaction(transaction);
    throw err;
  }
};

/**
 * Retrieves an connection from the database by ID.
 * 
 * @param {Object} payload - The request payload containing the connection ID in params.
 * @param {Object} payload.params - The request params containing the connection ID.
 * @returns {Promise<Object>} - A Promise that resolves to the retrieved connection object.
 */
exports.get_connection_by_id = async (payload) => {
  const { connection_id } = payload.params;
  const response = await connection_repository_obj.get_connection_by_id(connection_id);
  return response;
};

/**
 * Edits an existing connection in the database.
 * 
 * @param {Object} payload - The request payload containing the connection ID in params and updated connection object in body.
 * @param {Object} payload.params - The request params containing the connection ID.
 * @param {Object} payload.body - The request body containing the updated connection object.
 * @returns {Promise<Object>} - A Promise that resolves to the edited connection object.
 */
exports.edit_connection = async (payload) => {
  const { connection_id } = payload.params;
  const connection = payload.body;
  const transaction = await transaction_repository_obj.start_transaction();
  try {
    const [affected_rows, response] = await connection_repository_obj.edit_connection(connection_id, connection, transaction);

    // Commit the transaction after successful update
    await transaction_repository_obj.commit_transaction(transaction);

    return response;
  } catch (err) {
    // Rollback the transaction in case of an error
    await transaction_repository_obj.rollback_transaction(transaction);
    throw err;
  }
};

/**
 * Soft deletes an connection in the database.
 * 
 * @param {Object} payload - The request payload containing the connection ID in params and the deleted_by information in body.
 * @param {Object} payload.params - The request params containing the connection ID.
 * @returns {Promise<Object>} - A Promise that resolves to the archived connection object.
 */
exports.archive_connection = async (payload) => {
  const { connection_id } = payload.params;
  const transaction = await transaction_repository_obj.start_transaction();
  try {
    const [response] = await connection_repository_obj.archive_connection(connection_id, transaction);

    // Commit the transaction after successful archive
    await transaction_repository_obj.commit_transaction(transaction);

    return response;
  } catch (err) {
    // Rollback the transaction in case of an error
    await transaction_repository_obj.rollback_transaction(transaction);
    throw err;
  }
};

/**
 * Restores a soft-deleted connection in the database.
 * 
 * @param {Object} payload - The request payload containing the connection ID in params.
 * @param {Object} payload.params - The request params containing the connection ID.
 * @returns {Promise<Object>} - A Promise that resolves to the restored connection object.
 */
exports.restore_connection = async (payload) => {
  const { connection_id } = payload.params;
  const transaction = await transaction_repository_obj.start_transaction();
  try {
    const [response] = await connection_repository_obj.restore_connection(connection_id, transaction);

    // Commit the transaction after successful restore
    await transaction_repository_obj.commit_transaction(transaction);

    return response;
  } catch (err) {
    // Rollback the transaction in case of an error
    await transaction_repository_obj.rollback_transaction(transaction);
    throw err;
  }
};
