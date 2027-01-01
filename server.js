//TODO convert project to use ESM syntax
const path = require('node:path');
const express = require('express');
const dotenv = require('dotenv');
const bootcamps = require('./router/bootcamps');
const courses = require('./router/courses');
const auth = require('./router/auth');
const users = require('./router/users');
const reviews = require('./router/reviews');

const fileUpload = require('express-fileupload');
const cookieParser = require('cookie-parser');

const connectDB = require('./config/db');
// const logger = require('./middleware/logger')
const morgan = require('morgan');
const colors = require('colors');
const errorHandler = require('./middleware/error');
dotenv.config({ path: './config/config.env' });
const mongoSanitize = require('express-mongo-sanitize');
const { xss } = require('express-xss-sanitizer');
const { rateLimit } = require('express-rate-limit');
const hpp = require('hpp');
const cors = require('cors');

const helmet = require('helmet');

connectDB();

const app = express();
app.use(express.json());
app.use(cookieParser());
app.use(helmet());

// app.use(logger);
if (process.env.NODE_ENV == 'development') {
  app.use(morgan('dev'));
}

app.use(
  fileUpload({
    // limits: {
    //   fileSize: process.env.MAX_FILE_UPLOAD_SIZE,
    // },
    // abortOnLimit: true,
  })
);
app.use(mongoSanitize());
app.use(xss());

const limiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 100,
  // standardHeaders: 'draft-7',
  // legacyHeaders: false,
});

// Apply the rate limiting middleware to all requests.
app.use(limiter);
app.use(hpp());

app.use(express.static(path.join(__dirname, 'public')));
// app.use(cors());
app.options('*', cors());
app.use('/api/v1/bootcamps', bootcamps);
app.use('/api/v1/courses', courses);
app.use('/api/v1/reviews', reviews);
app.use('/api/v1/auth/', auth);
app.use('/api/v1/auth/users/', users);

app.use(errorHandler); //this must come after the line above it

const PORT = process.env.PORT || 5500;
const server = app.listen(
  PORT,
  console.log(
    `Server running in ${process.env.NODE_ENV} mode on port ${PORT}`.yellow.bold
  )
);

// close server when there is unhandled rejections
process.on('unhandledRejection', (err, Promise) => {
  console.log(`Error: ${err.message}`.red);
  server.close(() => process.exit(1));
});

//package-json alternate settings
//"start": "NODE_OPTIONS='--network-family-autoselection-attempt-timeout=500' NODE_ENV=producton nodemon server",
//"dev": "NODE_OPTIONS='--network-family-autoselection-attempt-timeout=500' nodemon server",

//disable ipv6 temporarily
// sudo sysctl -w net.ipv6.conf.all.disable_ipv6=0
// sudo sysctl -w net.ipv6.conf.default.disable_ipv6=0