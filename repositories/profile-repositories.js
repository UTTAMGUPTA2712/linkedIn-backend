const { profile } = require("../models");
const { sequelize } = require("../config/db-connection");
const { base_repository } = require("./base-repositories");
const { Op, Sequelize } = require("sequelize");

/**
 * Repository class for handling operations related to profiles in the database.
 * Extends the base repository class.
 */
class profile_repository extends base_repository {
  /**
   * Array of columns to be returned when querying the profile repository.
   * @type {string[]}
   * @private
   */
  #returning_columns;

  /**
   * Constructor for profile_repository class.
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
   * Retrieves a paginated list of profiles based on specified filters.
   * 
   * @param {Object} filters - The object containing filter criteria.
   * @param {string} filters.name - The name of the profile.
   * @param {string} filters.status - The status of the profile.
   * @param {string[]} filters.institute - The array of profile institute abbreviations.
   * @param {Object} options - Additional options for ordering and pagination.
   * @param {string} options.order_type - The order type for the returned list of profiles (ascending or descending).
   * @param {string} options.order_column - The column name according to which ordering should take place.
   * @param {number} options.offset - The number of profiles to skip before selecting records.
   * @param {number} options.limit - The total number of profiles to be returned.
   * @param {boolean} archive - The soft delete option.
   * @returns {Promise<Object>} - A Promise that resolves to an object containing the filtered list of profiles and the total count.
   */
  async get_filtered_profiles({ name, profile_ids }, { order_type, order_column, offset, limit }, archive) {
    let criteria = {};
    let paranoid = true;
    const attributes = { exclude: ["id"] };
    const order = [[order_column, order_type]];

    if (name) criteria.name = { [Op.iLike]: `%${name}%` };
    if (profile_ids && profile_ids.length) criteria.uuid = { [Op.in]: profile_ids };
    if (archive && JSON.parse(archive)) paranoid = false;

    return this.find_and_count_all(criteria, [], offset, limit, order, paranoid, attributes);
  }

  /**
   * Creates a new profile in the database.
   * 
   * @param {Object} profile - The profile object to be created.
   * @param {Object} transaction - The transaction object for the operation.
   * @returns {Promise<Object>} - A Promise that resolves to the created profile object.
   */
  async create_profile(profile, transaction) {
    let options = {
      transaction,
    };

    return this.create(profile, options);
  }

  /**
   * Retrieves an profile from the database by ID.
   * 
   * @param {string} profile_id - The ID of the profile to retrieve.
   * @param {boolean} paranoid - The flag to indicate whether to include soft-deleted records.
   * @returns {Promise<Object>} - A Promise that resolves to the retrieved profile object.
   */
  async get_profile_by_id(profile_id, paranoid = true) {
    let criteria = { uuid: profile_id };
    const attributes = { exclude: ["id"] };

    return this.find_one(criteria, [], paranoid, attributes);
  }

  /**
   * Edits an existing profile in the database.
   * 
   * @param {string} profile_id - The ID of the profile to edit.
   * @param {Object} profile - The updated profile object.
   * @param {Object} transaction - The transaction object for the operation.
   * @returns {Promise<Array>} - A Promise that resolves to an array containing the number of affected rows and the edited profile object.
   */
  async edit_profile(profile_id, profile, transaction) {
    let criteria = { uuid: profile_id };

    return this.update(criteria, profile, [], transaction, this.#returning_columns);
  };

  /**
   * Soft deletes an profile in the database.
   * 
   * @param {string} profile_id - The ID of the profile to archive.
   * @param {Object} transaction - The transaction object for the operation.
   * @returns {Promise<Array>} - A Promise that resolves to an array containing the number of affected rows and the archived profile object.
   */
  async archive_profile(profile_id, transaction) {
    let criteria = { uuid: profile_id };

    return this.destroy(criteria, false, [], transaction, this.#returning_columns);
  }

  /**
   * Restores a soft-deleted profile in the database.
   * 
   * @param {string} profile_id - The ID of the profile to restore.
   * @param {Object} transaction - The transaction object for the operation.
   * @returns {Promise<Array>} - A Promise that resolves to an array containing the number of affected rows and the restored profile object.
   */
  async restore_profile(profile_id, transaction) {
    let criteria = { uuid: profile_id };

    return this.restore(criteria, [], transaction, this.#returning_columns);
  }

  /**
   * Retrieves all column names for the profile model.
   * @returns {Promise<Array>} - A Promise that resolves to an array containing all column names for the profile model.
   */
  async all_columns() {
    return this.all_columns_name();
  }
}

module.exports = {
  profile_repository_obj: new profile_repository({
    db_connection: sequelize,
    model: profile,
  }),
};
