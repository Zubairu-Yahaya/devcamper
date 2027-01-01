const mongoose = require('mongoose');
const slugify = require('slugify');
const geocoder = require('../utils/geocoder');
const Courses = require('./Course');

const BootcampSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please add a name'],
      unique: true,
      trim: true,
      maxlength: [50, 'Name can not be more than 50 characters'],
    },
    slug: String,
    description: {
      type: String,
      required: [true, 'Please add a description'],
      maxlength: [500, 'Description can not be more than 500 characters'],
    },
    website: {
      type: String,
      match: [
        /https?:\/\/(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)/,
        'Please use a valid URL with HTTP or HTTPS',
      ],
    },
    phone: {
      type: String,
      maxlength: [20, 'Phone number can not be longer than 20 characters'],
    },
    email: {
      type: String,
      match: [
        /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
        'Please add a valid email',
      ],
    },
    address: {
      type: String,
      required: [true, 'Please add an address'],
    },
    location: {
      // GeoJSON Point
      type: {
        type: String,
        enum: ['Point'],
      },
      coordinates: {
        type: [Number],
        index: '2dsphere',
      },
      formattedAddress: String,
      street: String,
      city: String,
      state: String,
      zipcode: String,
      country: String,
    },
    careers: {
      // Array of strings
      type: [String],
      required: true,
      enum: [
        'Web Development',
        'Mobile Development',
        'UI/UX',
        'Data Science',
        'Business',
        'Other',
      ],
    },
    averageRating: {
      type: Number,
      min: [1, 'Rating must be at least 1'],
      max: [10, 'Rating must can not be more than 10'],
    },
    averageCost: Number,
    photo: {
      type: String,
      default: 'no-photo.jpg',
    },
    housing: {
      type: Boolean,
      default: false,
    },
    jobAssistance: {
      type: Boolean,
      default: false,
    },
    jobGuarantee: {
      type: Boolean,
      default: false,
    },
    acceptGi: {
      type: Boolean,
      default: false,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
    user: {
      type: mongoose.Schema.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { toJSON: { virtuals: true }, toObject: { virtuals: true } }
);
BootcampSchema.pre('save', function (next) {
  this.slug = slugify(this.name, { lower: true });
  next();
});
// Geocode & locate location field
BootcampSchema.pre('save', async function (next) {
    // Skip if address wasn't provided or didn't change
    if (!this.isModified('address') || !this.address) {
        return next();
    }

    try {
        const loc = await geocoder.geocode(this.address);

        // 1. Empty / unexpected result — geocoder returns [] when nothing matched
        if (!Array.isArray(loc) || loc.length === 0) {
            return next(
                new Error(`Geocoding returned no results for address: "${this.address}"`)
            );
        }

        const result = loc[0];

        // 2. Partial result — guard against missing coordinates
        if (result.latitude == null || result.longitude == null) {
            return next(
                new Error(`Geocoding result missing coordinates for address: "${this.address}"`)
            );
        }

        this.location = {
            type: 'Point',
            coordinates: [result.longitude, result.latitude],
            formattedAddress: result.formattedAddress,
            street: result.streetName,
            city: result.city,
            state: result.stateCode,
            zipcode: result.zipcode,
            country: result.countryCode,
        };

        // Only wipe the raw address after a successful geocode
        this.address = undefined;
        next();
    } catch (err) {
        // 3. Network error, invalid API key, rate limit, etc.
        console.error('Full error:', err);
        console.error('Cause:', err.cause ?? err);
        throw err;
        // next(new Error(`Geocoding failed for address "${this.address}": ${err.message}`));
    }
});
// //goecode & locate location field
// BootcampSchema.pre('save', async function (next) {
//   const loc = await geocoder.geocode(this.address);
//   this.location = {
//     type: 'Point',
//     coordinates: [loc[0].longitude, loc[0].latitude],
//     formattedAddress: loc[0].formattedAddress,
//     street: loc[0].streetName,
//     city: loc[0].city,
//     state: loc[0].stateCode,
//     zipcode: loc[0].zipcode,
//     country: loc[0].countryCode,
//   };
//   this.address = undefined;
//   next();
// });
// cascade delete resourses when bootcamp is deleted
BootcampSchema.pre('deleteOne', async function (next) {
  const bootcamp = await this.model.findOne(this.getQuery());
  console.log(`Courses being removed for bootcamp ${bootcamp._id}`);
  await Courses.deleteMany({ bootcamp: { _id: bootcamp._id } });

  next();
});

// this allows reverse populating of related courses on bootcamp
BootcampSchema.virtual('courses', {
  ref: 'Course',
  localField: '_id',
  foreignField: 'bootcamp',
  justOne: false,
});

module.exports = mongoose.model('Bootcamp', BootcampSchema);
