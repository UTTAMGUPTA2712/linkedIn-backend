const router = require('express').Router();

router.get('/', (req, res, next) => {
  res.json({ status: 'This is the User Api Microservice' });
});

router.use('/users', require('./users-routes'));
router.use('/files', require('./file-routes'));
router.use('/auth', require('./auth-routes'));
router.use('/posts', require('./post-routes'));
router.use('/connections', require('./connection-routes'));
router.use('/profiles', require('./profile-routes'));
router.use('/chatrooms', require('./chatroom-routes'));

module.exports = router;
