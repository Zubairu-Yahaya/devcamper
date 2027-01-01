const fs = require('fs');
const mongoose = require('mongoose');
require('colors'); // side-effect: patches String.prototype
const dotenv = require('dotenv');
const dns = require('node:dns');

const Bootcamp = require('./models/Bootcamp');
const Course   = require('./models/Course');
const User     = require('./models/User');
const Review   = require('./models/Reviews');

// Prefer IPv4 on this NAT64 network (see note at the bottom)
dns.setDefaultResultOrder('ipv4first');

// Load env variables
dotenv.config({ path: './config/config.env' });

// Read JSON files
const bootcamps = JSON.parse(fs.readFileSync(`${__dirname}/_data/bootcamps.json`, 'utf-8'));
const courses   = JSON.parse(fs.readFileSync(`${__dirname}/_data/courses.json`, 'utf-8'));
const users     = JSON.parse(fs.readFileSync(`${__dirname}/_data/users.json`, 'utf-8'));
const reviews   = JSON.parse(fs.readFileSync(`${__dirname}/_data/reviews.json`, 'utf-8'));

// Import data into db — NO disconnect/exit here; let the caller own lifecycle
const importData = async () => {
  await Bootcamp.create(bootcamps);
  await Course.create(courses);
  await User.create(users);
  await Review.create(reviews);
  console.log('Data imported....'.green.inverse);
};

// Delete data from db
const deleteData = async () => {
  await Review.deleteMany({});   // dependents first
  await Course.deleteMany({});
  await User.deleteMany({});
  await Bootcamp.deleteMany({});
  console.log('Data destroyed....'.red.inverse);
};

// Single entry point that owns connect → work → disconnect
(async () => {
  try {
    await mongoose.connect(process.env.MONGO_LOCAL_URI);

    const flag = process.argv[2];

    if (flag === '-i') {
      await importData();
    } else if (flag === '-d') {
      if (process.env.NODE_ENV === 'production') {
        console.error('NODE_ENV=production, refusing to delete database...');
        process.exitCode = 1;
        return;
      }
      await deleteData();
    } else {
      console.log('Usage: node seeder.js -i | -d');
    }
  } catch (err) {
    console.error(`Seeder failed: ${err.message}`);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
})();