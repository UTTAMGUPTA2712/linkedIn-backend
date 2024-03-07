const { auth_service } = require("../services");
const { handle_error } = require("../lib/error-handler");

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const response = await auth_service.login(email, password);
    if (!response) return res.status(400).json({ message: "Invalid email or password." });
    res.status(200).json(response);
  } catch (error) {
    handle_error(res, error);
  }
}

exports.logout = async (req, res) => {
  // const { token } = req.body;
  try {
    // await auth_service.logout(token);
    res.status(200).json({ message: "Logout successfully." });
  } catch (error) {
    handle_error(res, error);
  }
}

exports.register = async (req, res) => {
  try {
    const response = await auth_service.register(req.body);
    res.status(201).json(response);
  } catch (error) {
    handle_error(res, error);
  }
}