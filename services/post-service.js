const { post_repository_obj } = require("../repositories/post-repositories");
const { transaction_repository_obj } = require("../repositories/transaction-repositories");
const { find_paginated } = require("../lib/utils");

/**
 * Validates and adjusts query parameters for filtering posts.
 * 
 * @param {Object} payload - The request payload containing query parameters.
 * @param {Object} payload.query - The request query parameters.
 * @returns {Object} - The modified payload with validated query parameters.
 */
exports.validating_query_parameters = async (payload) => {
  let { archive = false, post_ids = [], order, order_column } = payload.query;

  // Convert archive string to a boolean
  if (archive === "true" || archive === true) payload.query.archive = true;
  else payload.query.archive = false;

  // Validate post_ids as an array
  if (post_ids && typeof post_ids === "string") {
    post_ids = post_ids.split(",");
    payload.query.post_ids = post_ids;
  } else if (post_ids && !Array.isArray(post_ids)) {
    payload.query.post_ids = [];
  }
  // Check order asc or desc. If not valid set to default
  if (order && !(order.toLowerCase() === "asc" || order.toLowerCase() === "desc")) payload.query.order = "";

  // Check order column name exist or not. If not exist set to default
  const columns = await post_repository_obj.all_columns();
  if (order_column && !columns[order_column]) payload.query.order_column = "";

  return payload;
};

/**
 * Retrieve a list of posts from the database based on specified filters.
 * 
 * @param {Object} payload - The request payload containing query parameters.
 * @param {Object} payload.query - The request query parameters.
 * @returns {Promise<Object>} - A Promise that resolves to an object containing the filtered list of posts and the total count.
 */
exports.get_filtered_posts = async (payload) => {
  payload = await this.validating_query_parameters(payload);
  let { user_id = "", post_ids = [], archive = false, page = 1, limit = 10, order, order_column } = payload.query;
  const token = payload.token;
  let options = find_paginated(page, limit);
  let offset = options.offset;
  limit = options.limit;

  let order_type = order || "DESC";
  order_column = order_column || "updated_at";
  let response = await post_repository_obj.get_filtered_posts({ user_id, post_ids }, token, { order_type, order_column, offset, limit }, archive);
  // response.total = response.count;
  // if (response.count === 0) {
  //   let total = await post_repository_obj.find_one();
  //   total ? total = 1 : total = 0;
  //   response.total = total;
  // }
  response.per_page = limit;
  response.current_page = options.page + 1;
  return response;
};

/**
 * Creates a new post in the database.
 * 
 * @param {Object} payload - The request payload containing the post object in the body.
 * @param {Object} payload.body - The request body containing the post object.
 * @returns {Promise<Object>} - A Promise that resolves to the created post object.
 */
exports.create_post = async (payload) => {
  const post = payload.body;
  const transaction = await transaction_repository_obj.start_transaction();
  try {
    const response = await post_repository_obj.create_post(post, transaction);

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
 * Retrieves an post from the database by ID.
 * 
 * @param {Object} payload - The request payload containing the post ID in params.
 * @param {Object} payload.params - The request params containing the post ID.
 * @returns {Promise<Object>} - A Promise that resolves to the retrieved post object.
 */
exports.get_post_by_id = async (payload) => {
  const { uuid } = payload.token
  const { post_id } = payload.params;
  const response = await post_repository_obj.get_post_by_id(post_id, uuid);
  return response;
};

/**
 * Edits an existing post in the database.
 * 
 * @param {Object} payload - The request payload containing the post ID in params and updated post object in body.
 * @param {Object} payload.params - The request params containing the post ID.
 * @param {Object} payload.body - The request body containing the updated post object.
 * @returns {Promise<Object>} - A Promise that resolves to the edited post object.
 */
exports.edit_post = async (payload) => {
  const { post_id } = payload.params;
  const post = payload.body;
  const transaction = await transaction_repository_obj.start_transaction();
  try {
    const [affected_rows, response] = await post_repository_obj.edit_post(post_id, post, transaction);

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
 * Soft deletes an post in the database.
 * 
 * @param {Object} payload - The request payload containing the post ID in params and the deleted_by information in body.
 * @param {Object} payload.params - The request params containing the post ID.
 * @returns {Promise<Object>} - A Promise that resolves to the archived post object.
 */
exports.archive_post = async (payload) => {
  const { post_id } = payload.params;
  const transaction = await transaction_repository_obj.start_transaction();
  try {
    const [response] = await post_repository_obj.archive_post(post_id, transaction);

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
 * Restores a soft-deleted post in the database.
 * 
 * @param {Object} payload - The request payload containing the post ID in params.
 * @param {Object} payload.params - The request params containing the post ID.
 * @returns {Promise<Object>} - A Promise that resolves to the restored post object.
 */
exports.restore_post = async (payload) => {
  const { post_id } = payload.params;
  const transaction = await transaction_repository_obj.start_transaction();
  try {
    const [response] = await post_repository_obj.restore_post(post_id, transaction);

    // Commit the transaction after successful restore
    await transaction_repository_obj.commit_transaction(transaction);

    return response;
  } catch (err) {
    // Rollback the transaction in case of an error
    await transaction_repository_obj.rollback_transaction(transaction);
    throw err;
  }
};
