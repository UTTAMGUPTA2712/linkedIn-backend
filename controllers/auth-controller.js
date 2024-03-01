const { auth_service } = require("../services");
const { handle_error } = require("../lib/error_handler");

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const token = await auth_service.login(email, password);
    res.status(200).json({ token });
  } catch (error) {
    handle_error(error, res);
  }
}

exports.logout = async (req, res) => {
  const { token } = req.body;
  try {
    await auth_service.logout(token);
    res.status(200).json({ message: "Logout successfully." });
  } catch (error) {
    handle_error(error, res);
  }
}

exports.register = async (req, res) => {
  try {
    const user = await auth_service.register(req.body);
    res.status(201).json({ user });
  } catch (error) {
    handle_error(error, res);
  }
}