const { post_service } = require("../services");
const { handle_error } = require("../lib/error_handler");

/**
 * Controller function to retrieve a filtered list of posts based on request parameters.
 * Handles successful and error responses.
 * 
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 */
exports.get_filtered_posts = async (req, res) => {
  try {
    const response = await post_service.get_filtered_posts(req);
    res.status(200).send(response);
  } catch (error) {
    console.log("Error during getting posts: ", error);
    handle_error(res, error);
  }
};

/**
 * Controller function to create a new post based on the request body.
 * Handles successful and error responses.
 * 
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 */
exports.create_post = async (req, res) => {
  try {
    const response = await post_service.create_post(req);
    if (!response) throw new Error("Post could not be created.");
    res.status(201).send(response);
  } catch (error) {
    console.log("Error during adding post: ", error);
    handle_error(res, error);
  }
};

/**
 * Controller function to retrieve an post by ID.
 * Handles successful and error responses.
 * 
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 */
exports.get_post_by_id = async (req, res) => {
  try {
    const response = await post_service.get_post_by_id(req);
    if (!response) return res.status(404).json({ message: "Post not found." });
    res.status(200).send(response);
  } catch (error) {
    console.log("Error during getting post: ", error);
    handle_error(res, error);
  }
};

/**
 * Controller function to edit an existing post based on the request body.
 * Handles successful and error responses.
 * 
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 */
exports.edit_post = async (req, res) => {
  try {
    const [response] = await post_service.edit_post(req);
    if (!response) return res.status(404).json({ error: "Post not found." });
    res.status(200).json(response);
  } catch (error) {
    console.log("Error during editing post: ", error);
    handle_error(res, error);
  }
};

/**
 * Controller function to archive (soft delete) an post based on the request parameters.
 * Handles successful and error responses.
 * 
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 */
exports.archive_post = async (req, res) => {
  try {
    const response = await post_service.archive_post(req);
    if (!response) return res.status(404).json({ error: "Post not found or already deleted." });
    res.status(200).json({ message: "Post deleted successfully." });
  } catch (error) {
    console.log("Error during archiving post: ", error);
    handle_error(res, error);
  }
};

/**
 * Controller function to restore a soft-deleted post based on the request parameters.
 * Handles successful and error responses.
 * 
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 */
exports.restore_post = async (req, res) => {
  try {
    const response = await post_service.restore_post(req);
    if (!response) return res.status(404).json({ error: "Post not found." });
    res.status(200).json(response);
  } catch (error) {
    console.log("Error during restoring post: ", error);
    handle_error(res, error);
  }
};
