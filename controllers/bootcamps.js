const path = require('node:path');
const Bootcamp = require('../models/Bootcamp');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/async');
const geocoder = require('../utils/geocoder');

//@desc     Get (Filtered) bootcamps
//@route    GET /api/v1/bootcamps/
//@access   Public
exports.getBootcamps = asyncHandler(async (req, res, next) => {
  res.status(200).json(res.advancedResults);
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
  req.body.user = req.user.id;
  const publishedBootcamp = await Bootcamp.findOne({ user: req.user.id });

  console.log('published: ' + publishedBootcamp);

  if (publishedBootcamp && req.user.role !== 'admin') {
    return next(
      new ErrorResponse(
        `The user with ID ${req.user.id} has already published a bootcamp`,
        400
      )
    );
  }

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
  let bootcamp = await Bootcamp.findById(req.params.id); 
  if (!bootcamp) {
    return next(
      new ErrorResponse(`Bootcamp not found with id of ${req.params.id}`, 404)
    );
  }
  // make sure the bootcamp has an owner
  if (!bootcamp.user) {
    return next(
      new ErrorResponse(
        `This bootcamp must have on owner before it can be updated`,
        400
      )
    );
  }
  // make sure user is the bootcamp owner
  if (bootcamp.user.toString() !== req.user.id && req.user.role !== 'admin') {
    return next(
      new ErrorResponse(
        `User with ID:  ${req.user.id} is not permitted to update this bootcamp`,
        403
      )
    );
  }
  bootcamp = await Bootcamp.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  res.status(200).json({ success: true, data: bootcamp });
});

//@desc     Delete bootcamp
//@route    DELETE /api/v1/bootcamps/id
//@access   Private
exports.deleteBootcamp = asyncHandler(async (req, res, next) => {
  let bootcamp = await Bootcamp.findById(req.params.id);

  if (!bootcamp) {
    return next(
      new ErrorResponse(`No Bootcamp found with id of ${req.params.id}`, 404)
    );
  }
  if (bootcamp.user.toString() !== req.user.id && req.user.role !== 'admin') {
    return next(
      new ErrorResponse(
        `User with ID:  ${req.user.id} is not permitted to delete this bootcamp`,
        403
      )
    );
  }
  bootcamp = await Bootcamp.deleteOne({ _id: req.params.id });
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
  if (bootcamp.user.toString() !== req.user.id && req.user.role !== 'admin') {
    return next(
      new ErrorResponse(
        `User with ID:  ${req.user.id} is not permitted to update this bootcamp`,
        403
      )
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
