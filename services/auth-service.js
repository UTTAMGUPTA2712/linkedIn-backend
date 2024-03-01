const { transaction_repository_obj } = require("../repositories/transaction-repositories");
const { compare_password, generate_token } = require("../lib/utils");
const { user_repository_obj } = require("../repositories/user-repositories");

exports.login = async (email, password) => {
  const transaction = await transaction_repository_obj.start_transaction();
  try {


    const user = await user_repository_obj.get_user_by_email(email);
    if (!user) {
      throw new Error("User not found.");
    }
    const is_valid = await compare_password(password, user.toJSON().password);
    if (!is_valid) {
      throw new Error("Invalid password.");
    }
    await user_repository_obj.edit_user(user.id, { online: true }, transaction);
    const token = await generate_token(user);
    transaction_repository_obj.commit_transaction(transaction);
    return token;
  } catch (error) {
    transaction_repository_obj.rollback_transaction(transaction);
    throw error;
  }
}

exports.register = async (user) => {
  const transaction = await transaction_repository_obj.start_transaction();
  try {
    const new_user = await user_repository_obj.create_user(user, transaction);
    transaction_repository_obj.commit_transaction(transaction);
    return new_user;
  } catch (error) {
    transaction_repository_obj.rollback_transaction(transaction);
    throw error;
  }
}