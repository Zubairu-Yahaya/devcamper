const Course = require('../models/Course');
const Bootcamp = require('../models/Bootcamp');

const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/async');

//@desc     Get all courses
//route     GET /api/v1/reviews
//@route    GET /api/v1/bootamps/:bootcampId/reviews
//@access   Public

exports.getCourses = asyncHandler(async (req, res, next) => {
  if (req.params.bootcampId) {
    const courses = await Course.find({ bootcamp: req.params.bootcampId });
    res
      .status(200)
      .json({ success: true, count: courses.length, data: courses });
  } else {
    res.status(200).json(res.advancedResults);
  }
});

//@desc     Get single course
//@route    GET /api/v1/course/:id
//@access   Public

exports.getCourse = asyncHandler(async (req, res, next) => {
  const course = await Course.findById(req.params.id);
  if (!course) {
    return next(
      new ErrorResponse(`No course found with the id:${req.params.id}`, 404)
    );
  }
  res.status(200).json({ success: true, data: course });
});

//@desc     Post Courses
//@route    POST /api/v1/bootcamp/:bootcampId/courses
//@access   Private
exports.addCourse = asyncHandler(async (req, res, next) => {
  req.body.bootcamp = req.params.bootcampId;
  const bootcamp = await Bootcamp.findById(req.params.bootcampId);

  if (!bootcamp) {
    return next(
      new ErrorResponse(
        `No Bootcamp found with the id of: ${req.params.bootcampId}`,
        404
      )
    );
  }
  if (bootcamp.user.toString() !== req.user.id && req.user.role !== 'admin') {
    return next(
      new ErrorResponse(
        `User with ID:  ${req.user.id} is not permitted to add course to bootcamp ${bootcamp.id}`,
        403
      )
    );
  }
  const course = await Course.create(req.body);
  res.status(201).json({ success: true, data: course });
});

//@desc     Update Course
//@route    PUT /api/v1/course/id
//@access   Private
exports.updateCourse = asyncHandler(async (req, res, next) => {
  let course = await Course.findById(req.params.id).exec();

  if (!course) {
    return next(
      new ErrorResponse(`No course found with id of ${req.params.id}`, 404)
    );
  }
  if (course.user.toString() !== req.user.id && req.user.role !== 'admin') {
    return next(
      new ErrorResponse(
        `User with ID:  ${req.user.id} is not permitted to update this course`,
        403
      )
    );
  }
  course = await Course.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({ success: true, data: course });
});

//@desc     Delete course
//@route    DELETE /api/v1/courses/id
//@access   Private
exports.deleteCourse = asyncHandler(async (req, res, next) => {
  const course = await Course.findById({ _id: req.params.id });

  if (!course) {
    return next(
      new ErrorResponse(`No course found with id of ${req.params.id}`, 404)
    );
  }
  if (course.user.toString() !== req.user.id && req.user.role !== 'admin') {
    return next(
      new ErrorResponse(
        `User with ID:  ${req.user.id} is not permitted to delete this course`,
        403
      )
    );
  }
  await Course.deleteOne({ _id: req.params.id });

  res.status(200).json({ success: true, data: {} });
});
