const { connection_service } = require("../services");
const { handle_error } = require("../lib/error-handler");

/**
 * Controller function to retrieve a filtered list of connections based on request parameters.
 * Handles successful and error responses.
 * 
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 */
exports.get_filtered_connections = async (req, res) => {
  try {
    const response = await connection_service.get_filtered_connections(req);
    res.status(200).send(response);
  } catch (error) {
    console.log("Error during getting connections: ", error);
    handle_error(res, error);
  }
};

/**
 * Controller function to create a new connection based on the request body.
 * Handles successful and error responses.
 * 
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 */
exports.create_connection = async (req, res) => {
  try {
    const response = await connection_service.create_connection(req);
    if (!response) throw new Error("Connection could not be created.");
    res.status(201).send(response);
  } catch (error) {
    console.log("Error during adding connection: ", error);
    handle_error(res, error);
  }
};

/**
 * Controller function to retrieve an connection by ID.
 * Handles successful and error responses.
 * 
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 */
exports.get_connection_by_id = async (req, res) => {
  try {
    const response = await connection_service.get_connection_by_id(req);
    if (!response) return res.status(404).json({ message: "Connection not found." });
    res.status(200).send(response);
  } catch (error) {
    console.log("Error during getting connection: ", error);
    handle_error(res, error);
  }
};

/**
 * Controller function to edit an existing connection based on the request body.
 * Handles successful and error responses.
 * 
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 */
exports.edit_connection = async (req, res) => {
  try {
    const [response] = await connection_service.edit_connection(req);
    if (!response) return res.status(404).json({ error: "Connection not found." });
    res.status(200).json(response);
  } catch (error) {
    console.log("Error during editing connection: ", error);
    handle_error(res, error);
  }
};

/**
 * Controller function to archive (soft delete) an connection based on the request parameters.
 * Handles successful and error responses.
 * 
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 */
exports.archive_connection = async (req, res) => {
  try {
    const response = await connection_service.archive_connection(req);
    if (!response) return res.status(404).json({ error: "Connection not found or already deleted." });
    res.status(200).json({ message: "Connection deleted successfully." });
  } catch (error) {
    console.log("Error during archiving connection: ", error);
    handle_error(res, error);
  }
};

/**
 * Controller function to restore a soft-deleted connection based on the request parameters.
 * Handles successful and error responses.
 * 
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 */
exports.restore_connection = async (req, res) => {
  try {
    const response = await connection_service.restore_connection(req);
    if (!response) return res.status(404).json({ error: "Connection not found." });
    res.status(200).json(response);
  } catch (error) {
    console.log("Error during restoring connection: ", error);
    handle_error(res, error);
  }
};
