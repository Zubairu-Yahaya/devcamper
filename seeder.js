const fs = require('fs');
const mongoose = require('mongoose');
const colors = require('colors');
const dotenv = require('dotenv');
const Bootcamp = require('./models/Bootcamp');
const Course = require('./models/Course');

// Load env variables
dotenv.config({ path: './config/config.env' });

mongoose.connect(process.env.MONGO_LOCAL_URI);

// Read Json File
const bootcamps = JSON.parse(
  fs.readFileSync(`${__dirname}/_data/bootcamps.json`, 'utf-8')
);
const courses = JSON.parse(
  fs.readFileSync(`${__dirname}/_data/courses.json`, 'utf-8')
);

// Import data in db
const importData = async () => {
  try {
    await Bootcamp.create(bootcamps);
    await Course.create(courses);

    console.log('Data imported....'.green.inverse);
    process.exit();
  } catch (error) {
    console.error(`Error Seeding data: ${error}`);
  }
};

// Import data in db
const deleteData = async () => {
  try {
    await Bootcamp.deleteMany({});
    await Course.deleteMany({});
    console.log('Data destroyed....'.red.inverse);
    process.exit();
  } catch (error) {
    console.error(`Error destroying seeded data: ${error}`);
  }
};

if (process.argv[2] === '-i') {
  importData();
}
if (process.argv[2] === '-d') {
  deleteData();
}
