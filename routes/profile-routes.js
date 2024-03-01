const { profile_controller } = require('../controllers');

const router = require('express').Router();

router
    .route("/")
    .get(profile_controller.get_filtered_profiles)
    .post(profile_controller.create_profile);

router
    .route("/:profile_id")
    .get(profile_controller.get_profile_by_id)
    .put(profile_controller.edit_profile)
    .delete(profile_controller.archive_profile)
    .patch(profile_controller.restore_profile);

module.exports = router;
