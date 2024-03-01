const { connection_controller } = require('../controllers');

const router = require('express').Router();

router
    .route("/")
    .get(connection_controller.get_filtered_connections)
    .post(connection_controller.create_connection);

router
    .route("/:connection_id")
    .get(connection_controller.get_connection_by_id)
    .put(connection_controller.edit_connection)
    .delete(connection_controller.archive_connection)
    .patch(connection_controller.restore_connection);

module.exports = router;
