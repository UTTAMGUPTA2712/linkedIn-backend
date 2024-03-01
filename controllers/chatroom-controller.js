const { chatroom_service } = require("../services");
const { handle_error } = require("../lib/error_handler");

/**
 * Controller function to retrieve a filtered list of chatrooms based on request parameters.
 * Handles successful and error responses.
 * 
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 */
exports.get_filtered_chatrooms = async (req, res) => {
  try {
    const response = await chatroom_service.get_filtered_chatrooms(req);
    res.status(200).send(response);
  } catch (error) {
    console.log("Error during getting chatrooms: ", error);
    handle_error(res, error);
  }
};

/**
 * Controller function to create a new chatroom based on the request body.
 * Handles successful and error responses.
 * 
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 */
exports.create_chatroom = async (req, res) => {
  try {
    const response = await chatroom_service.create_chatroom(req);
    if (!response) throw new Error("Chatroom could not be created.");
    res.status(201).send(response);
  } catch (error) {
    console.log("Error during adding chatroom: ", error);
    handle_error(res, error);
  }
};

/**
 * Controller function to retrieve an chatroom by ID.
 * Handles successful and error responses.
 * 
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 */
exports.get_chatroom_by_id = async (req, res) => {
  try {
    const response = await chatroom_service.get_chatroom_by_id(req);
    if (!response) return res.status(404).json({ message: "Chatroom not found." });
    res.status(200).send(response);
  } catch (error) {
    console.log("Error during getting chatroom: ", error);
    handle_error(res, error);
  }
};

/**
 * Controller function to edit an existing chatroom based on the request body.
 * Handles successful and error responses.
 * 
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 */
exports.edit_chatroom = async (req, res) => {
  try {
    const [response] = await chatroom_service.edit_chatroom(req);
    if (!response) return res.status(404).json({ error: "Chatroom not found." });
    res.status(200).json(response);
  } catch (error) {
    console.log("Error during editing chatroom: ", error);
    handle_error(res, error);
  }
};

/**
 * Controller function to archive (soft delete) an chatroom based on the request parameters.
 * Handles successful and error responses.
 * 
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 */
exports.archive_chatroom = async (req, res) => {
  try {
    const response = await chatroom_service.archive_chatroom(req);
    if (!response) return res.status(404).json({ error: "Chatroom not found or already deleted." });
    res.status(200).json({ message: "Chatroom deleted successfully." });
  } catch (error) {
    console.log("Error during archiving chatroom: ", error);
    handle_error(res, error);
  }
};

/**
 * Controller function to restore a soft-deleted chatroom based on the request parameters.
 * Handles successful and error responses.
 * 
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 */
exports.restore_chatroom = async (req, res) => {
  try {
    const response = await chatroom_service.restore_chatroom(req);
    if (!response) return res.status(404).json({ error: "Chatroom not found." });
    res.status(200).json(response);
  } catch (error) {
    console.log("Error during restoring chatroom: ", error);
    handle_error(res, error);
  }
};
