const { chatroom_repository_obj } = require("../repositories/chatroom-repositories");
const { transaction_repository_obj } = require("../repositories/transaction-repositories");
const { find_paginated } = require("../lib/utils");

/**
 * Validates and adjusts query parameters for filtering chatrooms.
 * 
 * @param {Object} payload - The request payload containing query parameters.
 * @param {Object} payload.query - The request query parameters.
 * @returns {Object} - The modified payload with validated query parameters.
 */
exports.validating_query_parameters = async (payload) => {
  let { archive = false, chatroom_ids = [], order, order_column } = payload.query;

  // Convert archive string to a boolean
  if (archive === "true" || archive === true) payload.query.archive = true;
  else payload.query.archive = false;

  // Validate chatroom_ids as an array
  if (chatroom_ids && typeof chatroom_ids === "string") {
    chatroom_ids = chatroom_ids.split(",");
    payload.query.chatroom_ids = chatroom_ids;
  } else if (chatroom_ids && !Array.isArray(chatroom_ids)) {
    payload.query.chatroom_ids = [];
  }
  // Check order asc or desc. If not valid set to default
  if (order && !(order.toLowerCase() === "asc" || order.toLowerCase() === "desc")) payload.query.order = "";

  // Check order column name exist or not. If not exist set to default
  const columns = await chatroom_repository_obj.all_columns();
  if (order_column && !columns[order_column]) payload.query.order_column = "";

  return payload;
};

/**
 * Retrieve a list of chatrooms from the database based on specified filters.
 * 
 * @param {Object} payload - The request payload containing query parameters.
 * @param {Object} payload.query - The request query parameters.
 * @returns {Promise<Object>} - A Promise that resolves to an object containing the filtered list of chatrooms and the total count.
 */
exports.get_filtered_chatrooms = async (payload) => {
  payload = await this.validating_query_parameters(payload);
  let { name = "", chatroom_ids = [], archive = false, page = 1, limit = 10, order, order_column } = payload.query;

  let options = find_paginated(page, limit);
  let offset = options.offset;
  limit = options.limit;

  let order_type = order || "DESC";
  order_column = order_column || "updated_at";
  let response = await chatroom_repository_obj.get_filtered_chatrooms({ name, chatroom_ids }, { order_type, order_column, offset, limit }, archive);
  // response.total = response.count;
  // if (response.count === 0) {
  //   let total = await chatroom_repository_obj.find_one();
  //   total ? total = 1 : total = 0;
  //   response.total = total;
  // }
  response.per_page = limit;
  response.current_page = options.page + 1;
  return response;
};

/**
 * Creates a new chatroom in the database.
 * 
 * @param {Object} payload - The request payload containing the chatroom object in the body.
 * @param {Object} payload.body - The request body containing the chatroom object.
 * @returns {Promise<Object>} - A Promise that resolves to the created chatroom object.
 */
exports.create_chatroom = async (payload) => {
  const chatroom = payload.body;
  const transaction = await transaction_repository_obj.start_transaction();
  try {
    const response = await chatroom_repository_obj.create_chatroom(chatroom, transaction);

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
 * Retrieves an chatroom from the database by ID.
 * 
 * @param {Object} payload - The request payload containing the chatroom ID in params.
 * @param {Object} payload.params - The request params containing the chatroom ID.
 * @returns {Promise<Object>} - A Promise that resolves to the retrieved chatroom object.
 */
exports.get_chatroom_by_id = async (payload) => {
  const { chatroom_id } = payload.params;
  const response = await chatroom_repository_obj.get_chatroom_by_id(chatroom_id);
  return response;
};

/**
 * Edits an existing chatroom in the database.
 * 
 * @param {Object} payload - The request payload containing the chatroom ID in params and updated chatroom object in body.
 * @param {Object} payload.params - The request params containing the chatroom ID.
 * @param {Object} payload.body - The request body containing the updated chatroom object.
 * @returns {Promise<Object>} - A Promise that resolves to the edited chatroom object.
 */
exports.edit_chatroom = async (payload) => {
  const { chatroom_id } = payload.params;
  const chatroom = payload.body;
  const transaction = await transaction_repository_obj.start_transaction();
  try {
    const [affected_rows, response] = await chatroom_repository_obj.edit_chatroom(chatroom_id, chatroom, transaction);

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
 * Soft deletes an chatroom in the database.
 * 
 * @param {Object} payload - The request payload containing the chatroom ID in params and the deleted_by information in body.
 * @param {Object} payload.params - The request params containing the chatroom ID.
 * @returns {Promise<Object>} - A Promise that resolves to the archived chatroom object.
 */
exports.archive_chatroom = async (payload) => {
  const { chatroom_id } = payload.params;
  const transaction = await transaction_repository_obj.start_transaction();
  try {
    const [response] = await chatroom_repository_obj.archive_chatroom(chatroom_id, transaction);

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
 * Restores a soft-deleted chatroom in the database.
 * 
 * @param {Object} payload - The request payload containing the chatroom ID in params.
 * @param {Object} payload.params - The request params containing the chatroom ID.
 * @returns {Promise<Object>} - A Promise that resolves to the restored chatroom object.
 */
exports.restore_chatroom = async (payload) => {
  const { chatroom_id } = payload.params;
  const transaction = await transaction_repository_obj.start_transaction();
  try {
    const [response] = await chatroom_repository_obj.restore_chatroom(chatroom_id, transaction);

    // Commit the transaction after successful restore
    await transaction_repository_obj.commit_transaction(transaction);

    return response;
  } catch (err) {
    // Rollback the transaction in case of an error
    await transaction_repository_obj.rollback_transaction(transaction);
    throw err;
  }
};
