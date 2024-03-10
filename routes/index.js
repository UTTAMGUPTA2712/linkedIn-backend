const { auth_middleware } = require('../middleware');

const router = require('express').Router();

router.get('/', (req, res, next) => {
  res.json({ status: 'This is the User Api Microservice' });
});
router.use('/auth', require('./auth-routes'));
router.use(auth_middleware.authtenticate)
router.use('/files', require('./file-routes'));
router.use('/posts', require('./post-routes'));
router.use('/connections', require('./connection-routes'));
router.use('/profiles', require('./profile-routes'));
router.use('/chatrooms', require('./chatroom-routes'));
router.use(auth_middleware.admin)
router.use('/users', require('./users-routes'));

module.exports = router;
