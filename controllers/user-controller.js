const { user_service } = require("../services");
const { handle_error } = require("../lib/error-handler");

/**
 * Controller function to retrieve a filtered list of users based on request parameters.
 * Handles successful and error responses.
 * 
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 */
exports.get_filtered_users = async (req, res) => {
  try {
    const response = await user_service.get_filtered_users(req);
    res.status(200).send(response);
  } catch (error) {
    console.log("Error during getting users: ", error);
    handle_error(res, error);
  }
};

/**
 * Controller function to create a new user based on the request body.
 * Handles successful and error responses.
 * 
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 */
exports.create_user = async (req, res) => {
  try {
    const response = await user_service.create_user(req);
    if (!response) throw new Error("User could not be created.");
    res.status(201).send(response);
  } catch (error) {
    console.log("Error during adding user: ", error);
    handle_error(res, error);
  }
};

/**
 * Controller function to retrieve an user by ID.
 * Handles successful and error responses.
 * 
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 */
exports.get_user_by_id = async (req, res) => {
  try {
    const response = await user_service.get_user_by_id(req);
    if (!response) return res.status(404).json({ message: "User not found." });
    res.status(200).send(response);
  } catch (error) {
    console.log("Error during getting user: ", error);
    handle_error(res, error);
  }
};

/**
 * Controller function to edit an existing user based on the request body.
 * Handles successful and error responses.
 * 
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 */
exports.edit_user = async (req, res) => {
  try {
    const [response] = await user_service.edit_user(req);
    if (!response) return res.status(404).json({ error: "User not found." });
    res.status(200).json(response);
  } catch (error) {
    console.log("Error during editing user: ", error);
    handle_error(res, error);
  }
};

/**
 * Controller function to archive (soft delete) an user based on the request parameters.
 * Handles successful and error responses.
 * 
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 */
exports.archive_user = async (req, res) => {
  try {
    const response = await user_service.archive_user(req);
    if (!response) return res.status(404).json({ error: "User not found or already deleted." });
    res.status(200).json({ message: "User deleted successfully." });
  } catch (error) {
    console.log("Error during archiving user: ", error);
    handle_error(res, error);
  }
};

/**
 * Controller function to restore a soft-deleted user based on the request parameters.
 * Handles successful and error responses.
 * 
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 */
exports.restore_user = async (req, res) => {
  try {
    const response = await user_service.restore_user(req);
    if (!response) return res.status(404).json({ error: "User not found." });
    res.status(200).json(response);
  } catch (error) {
    console.log("Error during restoring user: ", error);
    handle_error(res, error);
  }
};
