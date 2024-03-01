const { profile_repository_obj } = require("../repositories/profile-repositories");
const { transaction_repository_obj } = require("../repositories/transaction-repositories");
const { find_paginated } = require("../lib/utils");

/**
 * Validates and adjusts query parameters for filtering profiles.
 * 
 * @param {Object} payload - The request payload containing query parameters.
 * @param {Object} payload.query - The request query parameters.
 * @returns {Object} - The modified payload with validated query parameters.
 */
exports.validating_query_parameters = async (payload) => {
  let { archive = false, profile_ids = [], order, order_column } = payload.query;

  // Convert archive string to a boolean
  if (archive === "true" || archive === true) payload.query.archive = true;
  else payload.query.archive = false;

  // Validate profile_ids as an array
  if (profile_ids && typeof profile_ids === "string") {
    profile_ids = profile_ids.split(",");
    payload.query.profile_ids = profile_ids;
  } else if (profile_ids && !Array.isArray(profile_ids)) {
    payload.query.profile_ids = [];
  }
  // Check order asc or desc. If not valid set to default
  if (order && !(order.toLowerCase() === "asc" || order.toLowerCase() === "desc")) payload.query.order = "";

  // Check order column name exist or not. If not exist set to default
  const columns = await profile_repository_obj.all_columns();
  if (order_column && !columns[order_column]) payload.query.order_column = "";

  return payload;
};

/**
 * Retrieve a list of profiles from the database based on specified filters.
 * 
 * @param {Object} payload - The request payload containing query parameters.
 * @param {Object} payload.query - The request query parameters.
 * @returns {Promise<Object>} - A Promise that resolves to an object containing the filtered list of profiles and the total count.
 */
exports.get_filtered_profiles = async (payload) => {
  payload = await this.validating_query_parameters(payload);
  let { name = "", profile_ids = [], archive = false, page = 1, limit = 10, order, order_column } = payload.query;

  let options = find_paginated(page, limit);
  let offset = options.offset;
  limit = options.limit;

  let order_type = order || "DESC";
  order_column = order_column || "updated_at";
  let response = await profile_repository_obj.get_filtered_profiles({ name, profile_ids }, { order_type, order_column, offset, limit }, archive);
  // response.total = response.count;
  // if (response.count === 0) {
  //   let total = await profile_repository_obj.find_one();
  //   total ? total = 1 : total = 0;
  //   response.total = total;
  // }
  response.per_page = limit;
  response.current_page = options.page + 1;
  return response;
};

/**
 * Creates a new profile in the database.
 * 
 * @param {Object} payload - The request payload containing the profile object in the body.
 * @param {Object} payload.body - The request body containing the profile object.
 * @returns {Promise<Object>} - A Promise that resolves to the created profile object.
 */
exports.create_profile = async (payload) => {
  const profile = payload.body;
  const transaction = await transaction_repository_obj.start_transaction();
  try {
    const response = await profile_repository_obj.create_profile(profile, transaction);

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
 * Retrieves an profile from the database by ID.
 * 
 * @param {Object} payload - The request payload containing the profile ID in params.
 * @param {Object} payload.params - The request params containing the profile ID.
 * @returns {Promise<Object>} - A Promise that resolves to the retrieved profile object.
 */
exports.get_profile_by_id = async (payload) => {
  const { profile_id } = payload.params;
  const response = await profile_repository_obj.get_profile_by_id(profile_id);
  return response;
};

/**
 * Edits an existing profile in the database.
 * 
 * @param {Object} payload - The request payload containing the profile ID in params and updated profile object in body.
 * @param {Object} payload.params - The request params containing the profile ID.
 * @param {Object} payload.body - The request body containing the updated profile object.
 * @returns {Promise<Object>} - A Promise that resolves to the edited profile object.
 */
exports.edit_profile = async (payload) => {
  const { profile_id } = payload.params;
  const profile = payload.body;
  const transaction = await transaction_repository_obj.start_transaction();
  try {
    const [affected_rows, response] = await profile_repository_obj.edit_profile(profile_id, profile, transaction);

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
 * Soft deletes an profile in the database.
 * 
 * @param {Object} payload - The request payload containing the profile ID in params and the deleted_by information in body.
 * @param {Object} payload.params - The request params containing the profile ID.
 * @returns {Promise<Object>} - A Promise that resolves to the archived profile object.
 */
exports.archive_profile = async (payload) => {
  const { profile_id } = payload.params;
  const transaction = await transaction_repository_obj.start_transaction();
  try {
    const [response] = await profile_repository_obj.archive_profile(profile_id, transaction);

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
 * Restores a soft-deleted profile in the database.
 * 
 * @param {Object} payload - The request payload containing the profile ID in params.
 * @param {Object} payload.params - The request params containing the profile ID.
 * @returns {Promise<Object>} - A Promise that resolves to the restored profile object.
 */
exports.restore_profile = async (payload) => {
  const { profile_id } = payload.params;
  const transaction = await transaction_repository_obj.start_transaction();
  try {
    const [response] = await profile_repository_obj.restore_profile(profile_id, transaction);

    // Commit the transaction after successful restore
    await transaction_repository_obj.commit_transaction(transaction);

    return response;
  } catch (err) {
    // Rollback the transaction in case of an error
    await transaction_repository_obj.rollback_transaction(transaction);
    throw err;
  }
};
