const { profile_service } = require("../services");
const { handle_error } = require("../lib/error-handler");

/**
 * Controller function to retrieve a filtered list of profiles based on request parameters.
 * Handles successful and error responses.
 * 
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 */
exports.get_filtered_profiles = async (req, res) => {
  try {
    const response = await profile_service.get_filtered_profiles(req);
    res.status(200).send(response);
  } catch (error) {
    console.log("Error during getting profiles: ", error);
    handle_error(res, error);
  }
};

/**
 * Controller function to create a new profile based on the request body.
 * Handles successful and error responses.
 * 
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 */
exports.create_profile = async (req, res) => {
  try {
    const response = await profile_service.create_profile(req);
    if (!response) throw new Error("Profile could not be created.");
    res.status(201).send(response);
  } catch (error) {
    console.log("Error during adding profile: ", error);
    handle_error(res, error);
  }
};

/**
 * Controller function to retrieve an profile by ID.
 * Handles successful and error responses.
 * 
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 */
exports.get_profile_by_id = async (req, res) => {
  try {
    const response = await profile_service.get_profile_by_id(req);
    if (!response) return res.status(404).json({ message: "Profile not found." });
    res.status(200).send(response);
  } catch (error) {
    console.log("Error during getting profile: ", error);
    handle_error(res, error);
  }
};

/**
 * Controller function to edit an existing profile based on the request body.
 * Handles successful and error responses.
 * 
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 */
exports.edit_profile = async (req, res) => {
  try {
    const [response] = await profile_service.edit_profile(req);
    if (!response) return res.status(404).json({ error: "Profile not found." });
    res.status(200).json(response);
  } catch (error) {
    console.log("Error during editing profile: ", error);
    handle_error(res, error);
  }
};

/**
 * Controller function to archive (soft delete) an profile based on the request parameters.
 * Handles successful and error responses.
 * 
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 */
exports.archive_profile = async (req, res) => {
  try {
    const response = await profile_service.archive_profile(req);
    if (!response) return res.status(404).json({ error: "Profile not found or already deleted." });
    res.status(200).json({ message: "Profile deleted successfully." });
  } catch (error) {
    console.log("Error during archiving profile: ", error);
    handle_error(res, error);
  }
};

/**
 * Controller function to restore a soft-deleted profile based on the request parameters.
 * Handles successful and error responses.
 * 
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 */
exports.restore_profile = async (req, res) => {
  try {
    const response = await profile_service.restore_profile(req);
    if (!response) return res.status(404).json({ error: "Profile not found." });
    res.status(200).json(response);
  } catch (error) {
    console.log("Error during restoring profile: ", error);
    handle_error(res, error);
  }
};
