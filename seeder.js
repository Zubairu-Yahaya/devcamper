const fs = require('fs');
const mongoose = require('mongoose');
const colors = require('colors');
const dotenv = require('dotenv');
const Bootcamp = require('./models/Bootcamp');
const Course = require('./models/Course');
const User = require('./models/User');
const Review = require('./models/Reviews')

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
const users = JSON.parse(
  fs.readFileSync(`${__dirname}/_data/users.json`, 'utf-8')
);
const reviews = JSON.parse(
  fs.readFileSync(`${__dirname}/_data/reviews.json`, 'utf-8')
);

// Import data in db
const importData = async () => {
  try {
    await Bootcamp.create(bootcamps);
    await Course.create(courses);
    await User.create(users);
    await Review.create(reviews);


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
    await User.deleteMany({});
    await Review.deleteMany({})

    console.log('Data destroyed....'.red.inverse);
    process.exit();
  } catch (error) {
    console.error(`Error destroying seeded data: ${error}`);
  }
};

if (process.argv[2] === '-i') {
  await importData();
}
if (process.argv[2] === '-d') {
  if(process.env.NODE_ENV === 'production') {
    console.log('NODE_ENV=production, refusing to delete database...');
    process.exit(1);
  }
  await deleteData();

}


await mongoose.disconnect();
process.exit(0);