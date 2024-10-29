const path = require('node:path');
const Bootcamp = require('../models/Bootcamp');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/async');
const geocoder = require('../utils/geocoder');

//@desc     Get (Filtered) bootcamps
//@route    GET /api/v1/bootcamps/
//@access   Public
exports.getBootcamps = asyncHandler(async (req, res, next) => {
  let query;
  const copiedQuery = { ...req.query };
  const fields = ['select', 'sort', 'page', 'limit'];
  fields.forEach((param) => delete copiedQuery[param]);

  let queryString = JSON.stringify(copiedQuery);
  queryString = queryString.replace(
    /\b(lt|lte|gt|gte|eq|in)\b/g,
    (match) => `$${match}`
  );
  query = Bootcamp.find(JSON.parse(queryString)).populate('courses');
  if (req.query.select) {
    const selectedFields = req.query.select.split(',').join(' ');
    query = query.select(selectedFields);
  }

  if (req.query.sort) {
    const sortBy = req.query.sort.split(',').join(' ');
    query = query.sort(sortBy);
  } else {
    query = query.sort('-createdAt');
  }

  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 10;
  const startIndex = (page - 1) * limit;
  const endIndex = page * limit;
  const totalDocument = await Bootcamp.countDocuments({});

  query = query.skip(startIndex).limit(limit);

  const bootcamps = await query;
  const pagination = {};

  if (endIndex < totalDocument) {
    pagination.next = {
      page: page + 1,
      limit,
    };
  }
  if (startIndex > 0) {
    pagination.prev = {
      page: page - 1,
      limit,
    };
  }
  res.status(200).json({
    success: true,
    count: bootcamps.length,
    pagination: pagination,
    data: bootcamps,
  });
});

// //@desc     Get all bootcamps
// //@route    GET /api/v1/bootcamps
// //@access   Public
// exports.getBootcamps = asyncHandler(async (req, res, next) => {
//   const bootcamps = await Bootcamp.find();
//   res
//     .status(200)
//     .json({ success: true, count: bootcamps.length, data: bootcamps });
// });

//@desc     Get bootcamp within a  radius
//@route    GET /api/v1/bootcamps/radius/:zipcode/:distance
//@access   Private
exports.getBootcampsInRadius = asyncHandler(async (req, res, next) => {
  const { zipcode, distance } = req.params;
  const loc = await geocoder.geocode(zipcode);
  const lng = loc[0].longitude;
  const lat = loc[0].latitude;
  const earthRadiusInMiles = 3963.2;
  const radianDistance = distance / earthRadiusInMiles;

  const bootcamps = await Bootcamp.find({
    location: { $geoWithin: { $centerSphere: [[lng, lat], radianDistance] } },
  });
  res
    .status(200)
    .json({ success: true, count: bootcamps.length, data: bootcamps });
});

//@desc     Post bootcamps
//@route    POST /api/v1/bootcamps
//@access   Private
exports.createBootcamp = asyncHandler(async (req, res, next) => {
  console.log(req.body);
  const bootcamp = await Bootcamp.create(req.body);
  res.status(201).json({ success: true, data: bootcamp });
});

//@desc     Get bootcamp
//@route    GET /api/v1/bootcamps/id
//@access   Private
exports.getBootcamp = asyncHandler(async (req, res, next) => {
  const bootcamp = await Bootcamp.findById(req.params.id);
  if (!bootcamp) {
    return next(
      new ErrorResponse(`Bootcamp not found with id of ${req.params.id}`, 404)
    );
  }
  res.status(200).json({ success: true, data: bootcamp });
});

//@desc     Update bootcamp
//@route    PUT /api/v1/bootcamps/id
//@access   Private
exports.updateBootcamp = asyncHandler(async (req, res, next) => {
  const bootcamp = await Bootcamp.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!bootcamp) {
    return next(
      new ErrorResponse(`Bootcamp not found with id of ${req.params.id}`, 404)
    );
  }
  res.status(200).json({ success: true, data: bootcamp });
});

//@desc     Delete bootcamp
//@route    DELETE /api/v1/bootcamps/id
//@access   Private
exports.deleteBootcamp = asyncHandler(async (req, res, next) => {
  const bootcamp = await Bootcamp.deleteOne({ _id: req.params.id });

  if (!bootcamp) {
    return next(
      new ErrorResponse(`No Bootcamp found with id of ${req.params.id}`, 404)
    );
  }

  res.status(200).json({ success: true, data: {} });
});

//@desc     Uplaod bootcamp photo
//@route    PUT /api/v1/bootcamps/:id/photo
//@access   Private
exports.uploadBootcampPhoto = asyncHandler(async (req, res, next) => {
  const bootcamp = await Bootcamp.findById(req.params.id);

  if (!bootcamp) {
    return next(
      new ErrorResponse(`No Bootcamp found with id of ${req.params.id}`, 404)
    );
  }
  // photo upload logic
  if (!req.files) {
    return next(new ErrorResponse(`Please upload a file`, 400));
  }
  const file = req.files.files;
  const { mimetype, size, name } = file;
  if (!mimetype.startsWith('image')) {
    return next(new ErrorResponse(`Please upload an image file`, 400));
  }
  let allowedImageSize = process.env.MAX_FILE_UPLOAD_SIZE;
  if (size > allowedImageSize) {
    return next(
      new ErrorResponse(
        `Please upload an image less than ${allowedImageSize} Kb `,
        400
      )
    );
  }
  file.name = `photo_${bootcamp._id}${path.parse(name).ext}`;
  file.mv(`${process.env.FILE_UPLOAD_PATH}/${file.name}`, async (err) => {
    if (err) {
      console.log(err);
      return next(new ErrorResponse('Problem with file uplaod', 500));
    }
    await Bootcamp.findByIdAndUpdate(req.params.id, { photo: file.name });
    res.status(200).json({ success: true, data: file.name });
  });
});

// exports.deleteBootcamp = async (req, res, next) => {
//   try {
//     const bootcamp = await Bootcamp.findByIdAndDelete(req.params.id);
//     if (!bootcamp) {
//       return res.status(404).json({ success: false });
//     }
//     res.status(200).json({ success: true, data: {} });
//   } catch (error) {
//     next(error);
//   }
// };
