const { verify_token } = require("../lib/utils");

exports.authtenticate = async (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ error: "Unauthorized." });
    }
    const user = await verify_token(token);
    if (user === null) {
        return res.status(401).json({ error: "Unauthorized." });
    }
    req.token = user;
    next();
}

exports.admin = async (req, res, next) => {
    if (req.token.title !== "admin") {
        return res.status(401).json({ error: "Unauthorized." });
    }
    next();
}