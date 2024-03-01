const { verify_token } = require("../lib/utils");

exports.authtenticate = (req, res, next) => {
    const token = req.headers['backend-access-token'];
    if (!token) {
        return res.status(401).json({ error: "Unauthorized." });
    }
    const user = verify_token(token);
    if (user === null) {
        return res.status(401).json({ error: "Unauthorized." });
    }
    req.body.token = user;
    next();
}