const { chatroom_controller } = require('../controllers');

const router = require('express').Router();

router
    .route("/")
    .get(chatroom_controller.get_filtered_chatrooms)
    .post(chatroom_controller.create_chatroom);

router
    .route("/:chatroom_id")
    .get(chatroom_controller.get_chatroom_by_id)
    .put(chatroom_controller.edit_chatroom)
    .delete(chatroom_controller.archive_chatroom)
    .patch(chatroom_controller.restore_chatroom);

module.exports = router;
