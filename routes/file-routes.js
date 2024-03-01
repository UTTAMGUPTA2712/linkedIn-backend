const { file_controller } = require('../controllers');
const { multer_middleware } = require('../middleware');
const router = require('express').Router();

router.put("/single", multer_middleware.single, file_controller.upload_file)
router.put("/multiple", multer_middleware.multiple, file_controller.upload_file)

module.exports = router;
