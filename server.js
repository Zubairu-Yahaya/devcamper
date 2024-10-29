const path = require('node:path');
const express = require('express');
const dotenv = require('dotenv');
const bootcamps = require('./router/bootcamps');
const courses = require('./router/courses');
const auth = require('./router/auth');

const fileUpload = require('express-fileupload');

const connectDB = require('./config/db');
// const logger = require('./middleware/logger')
const morgan = require('morgan');
const colors = require('colors');
const errorHandler = require('./middleware/error');
dotenv.config({ path: './config/config.env' });

connectDB();

const app = express();
app.use(express.json());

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
app.use(express.static(path.join(__dirname, 'public')));
app.use('/api/v1/bootcamps', bootcamps);
app.use('/api/v1/courses', courses);
app.use('/api/v1/auth/', auth)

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
