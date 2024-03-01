const { user_repository_obj } = require("../repositories/user-repositories");
const { transaction_repository_obj } = require("../repositories/transaction-repositories");
const { find_paginated } = require("../lib/utils");

/**
 * Validates and adjusts query parameters for filtering users.
 * 
 * @param {Object} payload - The request payload containing query parameters.
 * @param {Object} payload.query - The request query parameters.
 * @returns {Object} - The modified payload with validated query parameters.
 */
exports.validating_query_parameters = async (payload) => {
  let { archive = false, user_ids = [], order, order_column } = payload.query;

  // Convert archive string to a boolean
  if (archive === "true" || archive === true) payload.query.archive = true;
  else payload.query.archive = false;

  // Validate user_ids as an array
  if (user_ids && typeof user_ids === "string") {
    user_ids = user_ids.split(",");
    payload.query.user_ids = user_ids;
  } else if (user_ids && !Array.isArray(user_ids)) {
    payload.query.user_ids = [];
  }
  // Check order asc or desc. If not valid set to default
  if (order && !(order.toLowerCase() === "asc" || order.toLowerCase() === "desc")) payload.query.order = "";

  // Check order column name exist or not. If not exist set to default
  const columns = await user_repository_obj.all_columns();
  if (order_column && !columns[order_column]) payload.query.order_column = "";

  return payload;
};

/**
 * Retrieve a list of users from the database based on specified filters.
 * 
 * @param {Object} payload - The request payload containing query parameters.
 * @param {Object} payload.query - The request query parameters.
 * @returns {Promise<Object>} - A Promise that resolves to an object containing the filtered list of users and the total count.
 */
exports.get_filtered_users = async (payload) => {
  payload = await this.validating_query_parameters(payload);
  let { name = "", user_ids = [], archive = false, page = 1, limit = 10, order, order_column } = payload.query;

  let options = find_paginated(page, limit);
  let offset = options.offset;
  limit = options.limit;

  let order_type = order || "DESC";
  order_column = order_column || "updated_at";
  let response = await user_repository_obj.get_filtered_users({ name, user_ids }, { order_type, order_column, offset, limit }, archive);
  // response.total = response.count;
  // if (response.count === 0) {
  //   let total = await user_repository_obj.find_one();
  //   total ? total = 1 : total = 0;
  //   response.total = total;
  // }
  response.per_page = limit;
  response.current_page = options.page + 1;
  return response;
};

/**
 * Creates a new user in the database.
 * 
 * @param {Object} payload - The request payload containing the user object in the body.
 * @param {Object} payload.body - The request body containing the user object.
 * @returns {Promise<Object>} - A Promise that resolves to the created user object.
 */
exports.create_user = async (payload) => {
  const user = payload.body;
  const transaction = await transaction_repository_obj.start_transaction();
  try {
    const response = await user_repository_obj.create_user(user, transaction);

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
 * Retrieves an user from the database by ID.
 * 
 * @param {Object} payload - The request payload containing the user ID in params.
 * @param {Object} payload.params - The request params containing the user ID.
 * @returns {Promise<Object>} - A Promise that resolves to the retrieved user object.
 */
exports.get_user_by_id = async (payload) => {
  const { user_id } = payload.params;
  const response = await user_repository_obj.get_user_by_id(user_id);
  return response;
};

/**
 * Edits an existing user in the database.
 * 
 * @param {Object} payload - The request payload containing the user ID in params and updated user object in body.
 * @param {Object} payload.params - The request params containing the user ID.
 * @param {Object} payload.body - The request body containing the updated user object.
 * @returns {Promise<Object>} - A Promise that resolves to the edited user object.
 */
exports.edit_user = async (payload) => {
  const { user_id } = payload.params;
  const user = payload.body;
  const transaction = await transaction_repository_obj.start_transaction();
  try {
    const [affected_rows, response] = await user_repository_obj.edit_user(user_id, user, transaction);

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
 * Soft deletes an user in the database.
 * 
 * @param {Object} payload - The request payload containing the user ID in params and the deleted_by information in body.
 * @param {Object} payload.params - The request params containing the user ID.
 * @returns {Promise<Object>} - A Promise that resolves to the archived user object.
 */
exports.archive_user = async (payload) => {
  const { user_id } = payload.params;
  const transaction = await transaction_repository_obj.start_transaction();
  try {
    const [response] = await user_repository_obj.archive_user(user_id, transaction);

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
 * Restores a soft-deleted user in the database.
 * 
 * @param {Object} payload - The request payload containing the user ID in params.
 * @param {Object} payload.params - The request params containing the user ID.
 * @returns {Promise<Object>} - A Promise that resolves to the restored user object.
 */
exports.restore_user = async (payload) => {
  const { user_id } = payload.params;
  const transaction = await transaction_repository_obj.start_transaction();
  try {
    const [response] = await user_repository_obj.restore_user(user_id, transaction);

    // Commit the transaction after successful restore
    await transaction_repository_obj.commit_transaction(transaction);

    return response;
  } catch (err) {
    // Rollback the transaction in case of an error
    await transaction_repository_obj.rollback_transaction(transaction);
    throw err;
  }
};
