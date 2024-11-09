const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  register,
  login,
  logout,
  getMe,
  forgotPassword,
  resetPassword,
  updateDetails,
  updatePassword,
} = require('../controllers/auth');

router.post('/register', register);
router.post('/login', login);
router.route('/logout').get(protect, logout);

router.post('/forgotpassword', forgotPassword);
router.post('/resetpassword/:resettoken', resetPassword);

router.route('/me').get(protect, getMe);
router.route('/updatedetails').put(protect, updateDetails);
router.route('/updatepassword').put(protect, updatePassword);


module.exports = router;
