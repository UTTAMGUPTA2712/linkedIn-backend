const { post_controller } = require('../controllers');

const router = require('express').Router();

router
    .route("/")
    .get(post_controller.get_filtered_posts)
    .post(post_controller.create_post);

router
    .route("/:post_id")
    .get(post_controller.get_post_by_id)
    .put(post_controller.edit_post)
    .delete(post_controller.archive_post)
    .patch(post_controller.restore_post);

module.exports = router;
