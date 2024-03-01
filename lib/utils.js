const { validate } = require("uuid");
const bcrypt = require("bcryptjs");
var jwt = require('jsonwebtoken');

exports.is_valid_uuid = async (id) => {
    return validate(id);
}

exports.is_valid_date = (date_string) => {
    return (date_string && new Date(date_string).toString() !== "Invalid Date") || false;
}

exports.find_paginated = (page, limit) => {
    page = Math.abs(parseInt(page)) || 1;
    limit = Math.abs(parseInt(limit)) || 10;

    limit = limit > 50 ? 50 : limit;
    page = page >= 1 ? page - 1 : 0;

    const offset = page * limit;

    return { limit, offset, page };
}

exports.encrypt_password = async (password) => {
    var salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(password, salt);
    return { hash, salt };
}

exports.compare_password = async (password, hash) => {
    return await bcrypt.compare(password, hash);
}

exports.generate_token = async (data) => {
    return jwt.sign(data, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRATION });
}

exports.verify_token = async (token) => {
    return jwt.verify(token, process.env.JWT_SECRET);
}