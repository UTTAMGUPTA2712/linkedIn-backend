const { transaction_repository_obj } = require("../repositories/transaction-repositories");
const { compare_password, generate_token } = require("../lib/utils");
const { user_repository_obj } = require("../repositories/user-repositories");

exports.login = async (email, password) => {
  try {
    const response = await user_repository_obj.get_user_by_email(email);
    if (response) {
      const user = response.toJSON();
      const is_valid = await compare_password(password, user.password);
      if (is_valid) {
        const token = await generate_token(user);
        return { token, user };
      }
    }
    return null;
  } catch (error) {
    throw error;
  }
}

exports.register = async (payload) => {
  const transaction = await transaction_repository_obj.start_transaction();
  try {
    const user = await user_repository_obj.create_user(payload, transaction);

    const token = await generate_token(user);
    transaction_repository_obj.commit_transaction(transaction);
    return { token, user };
  } catch (error) {
    transaction_repository_obj.rollback_transaction(transaction);
    throw error;
  }
}