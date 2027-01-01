import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import 'colors'; // side-effect import: patches String.prototype (.green, .inverse, etc.)
import dotenv from 'dotenv';

import Bootcamp from './models/Bootcamp.js';
import Course from './models/Course.js';
import User from './models/User.js';
import Review from './models/Reviews.js';

// __dirname is not defined in ESM — recreate it
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load env variables
dotenv.config({ path: './config/config.env' });

// Read JSON files
const bootcamps = JSON.parse(fs.readFileSync(`${__dirname}/_data/bootcamps.json`, 'utf-8'));
const courses   = JSON.parse(fs.readFileSync(`${__dirname}/_data/courses.json`, 'utf-8'));
const users     = JSON.parse(fs.readFileSync(`${__dirname}/_data/users.json`, 'utf-8'));
const reviews   = JSON.parse(fs.readFileSync(`${__dirname}/_data/reviews.json`, 'utf-8'));

// Import data into db
const importData = async () => {
    try {
        await Bootcamp.create(bootcamps);
        await Course.create(courses);
        await User.create(users);
        await Review.create(reviews);
        console.log('Data imported....'.green.inverse);
    } catch (error) {
        console.error(`Error seeding data: ${error.message}`);
        throw error;
    }
};

// Delete data from db
const deleteData = async () => {
    try {
        await Review.deleteMany({});   // delete dependents first
        await Course.deleteMany({});
        await User.deleteMany({});
        await Bootcamp.deleteMany({});
        console.log('Data destroyed....'.red.inverse);
    } catch (error) {
        console.error(`Error destroying seeded data: ${error.message}`);
        throw error;
    }
};

const run = async () => {
    await mongoose.connect(process.env.MONGO_LOCAL_URI);

    const flag = process.argv[2];

    if (flag === '-i') {
        await importData();
    } else if (flag === '-d') {
        if (process.env.NODE_ENV === 'production') {
            console.log('NODE_ENV=production, refusing to delete database...');
            process.exitCode = 1;
            return;
        }
        await deleteData();
    } else {
        console.log('Usage: node seed.js -i | -d');
    }
};

try {
    await run();
} catch (error) {
    console.error('Seeder failed:', error);
    process.exitCode = 1;
} finally {
    await mongoose.disconnect();
    process.exit();
}