const { post, reaction } = require("../models");
const { sequelize } = require("../config/db-connection");
const { base_repository } = require("./base-repositories");
const { Op, Sequelize } = require("sequelize");

/**
 * Repository class for handling operations related to posts in the database.
 * Extends the base repository class.
 */
class post_repository extends base_repository {
  /**
   * Array of columns to be returned when querying the post repository.
   * @type {string[]}
   * @private
   */
  #returning_columns;

  /**
   * Constructor for post_repository class.
   * @param {Object} payload - The payload containing database connection and model information.
   */
  constructor(payload) {
    super(payload);
    this.#returning_columns = [
      "uuid",
      "content",
      "media",
      "created_at",
      "updated_at",
      "deleted_at",
    ];
  }

  /**
   * Retrieves a paginated list of posts based on specified filters.
   * 
   * @param {Object} filters - The object containing filter criteria.
   * @param {string} filters.name - The name of the post.
   * @param {string} filters.status - The status of the post.
   * @param {string[]} filters.institute - The array of post institute abbreviations.
   * @param {Object} options - Additional options for ordering and pagination.
   * @param {string} options.order_type - The order type for the returned list of posts (ascending or descending).
   * @param {string} options.order_column - The column name according to which ordering should take place.
   * @param {number} options.offset - The number of posts to skip before selecting records.
   * @param {number} options.limit - The total number of posts to be returned.
   * @param {boolean} archive - The soft delete option.
   * @returns {Promise<Object>} - A Promise that resolves to an object containing the filtered list of posts and the total count.
   */
  async get_filtered_posts({ user_id, post_ids }, token, { order_type, order_column, offset, limit }, archive) {
    let criteria = {};
    let paranoid = true;
    const attributes = {
      exclude: ["id"],
      include: [
        [sequelize.literal(`(SELECT COUNT(*) FROM reactions WHERE user_id='${token.uuid}' and post_id=id)`), 'is_user_reacted'],
      ]
    };
    const order = [[order_column, order_type]];

    if (user_id) criteria.user_id = { [Op.eq]: user_id };
    if (post_ids && post_ids.length) criteria.uuid = { [Op.in]: post_ids };
    if (archive && JSON.parse(archive)) paranoid = false;

    const include = [
      // { 
      //   model: reaction, 
      //   as: 'reactions',
      //   // attributes: ['type',[sequelize.fn('COUNT', sequelize.col('type')), 'count']],
      //   group: 'type',
      // },
    ];
    // console.log('include: ', include);
    return this.find_and_count_all(criteria, include, offset, limit, order, paranoid, attributes);
  }

  /**
   * Creates a new post in the database.
   * 
   * @param {Object} post - The post object to be created.
   * @param {Object} transaction - The transaction object for the operation.
   * @returns {Promise<Object>} - A Promise that resolves to the created post object.
   */
  async create_post(post, transaction) {
    let options = {
      transaction,
      include: [
        {
          model: reaction,
          as: 'reactions',
          // attributes: ['type',[sequelize.fn('COUNT', sequelize.col('type')), 'count']],
          // group: 'type',
        },
      ]
    };

    return this.create(post, options);
  }

  /**
   * Retrieves an post from the database by ID.
   * 
   * @param {string} post_id - The ID of the post to retrieve.
   * @param {boolean} paranoid - The flag to indicate whether to include soft-deleted records.
   * @returns {Promise<Object>} - A Promise that resolves to the retrieved post object.
   */
  async get_post_by_id(post_id, user_id, paranoid = true) {
    let criteria = { uuid: post_id };
    const [data] = await sequelize.query('(SELECT type, COUNT(*) FROM reactions WHERE post_id=5 GROUP BY reactions.type)')
    console.log('data: ', data);
    const attributes = {
      exclude: ["id"],
      include: [
        [sequelize.literal(`(SELECT COUNT(*) FROM reactions WHERE user_id='${user_id}' and post_id=id)`), 'is_user_reacted'],
      ]
    };
    const include = [];

    const response = await this.find_one(criteria, include, paranoid, attributes);
    return { ...response?.toJSON(), reactions: data };
  }

  /**
   * Edits an existing post in the database.
   * 
   * @param {string} post_id - The ID of the post to edit.
   * @param {Object} post - The updated post object.
   * @param {Object} transaction - The transaction object for the operation.
   * @returns {Promise<Array>} - A Promise that resolves to an array containing the number of affected rows and the edited post object.
   */
  async edit_post(post_id, post, transaction) {
    console.log('post: ', post);
    let criteria = { uuid: post_id };
    return this.update(criteria, post, include, transaction, this.#returning_columns);
  };

  /**
   * Soft deletes an post in the database.
   * 
   * @param {string} post_id - The ID of the post to archive.
   * @param {Object} transaction - The transaction object for the operation.
   * @returns {Promise<Array>} - A Promise that resolves to an array containing the number of affected rows and the archived post object.
   */
  async archive_post(post_id, transaction) {
    let criteria = { uuid: post_id };

    return this.destroy(criteria, false, [], transaction, this.#returning_columns);
  }

  /**
   * Restores a soft-deleted post in the database.
   * 
   * @param {string} post_id - The ID of the post to restore.
   * @param {Object} transaction - The transaction object for the operation.
   * @returns {Promise<Array>} - A Promise that resolves to an array containing the number of affected rows and the restored post object.
   */
  async restore_post(post_id, transaction) {
    let criteria = { uuid: post_id };

    return this.restore(criteria, [], transaction, this.#returning_columns);
  }

  /**
   * Retrieves all column names for the post model.
   * @returns {Promise<Array>} - A Promise that resolves to an array containing all column names for the post model.
   */
  async all_columns() {
    return this.all_columns_name();
  }
}

module.exports = {
  post_repository_obj: new post_repository({
    db_connection: sequelize,
    model: post,
  }),
};
