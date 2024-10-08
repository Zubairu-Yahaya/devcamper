//@desc     Get all bootcamps
//@route    GET /api/v1/bootcamps
//@access   Public
exports.getBootcamps = (req, res, next) => {
  res.status(200).json({ success: true, msg: 'show all bootcamps' });
};

//@desc     Post bootcamps
//@route    POST /api/v1/bootcamps
//@access   Private
exports.createBootcamp = (req, res, next) => {
  res.status(200).json({ success: true, msg: 'create bootcamps' });
};

//@desc     Get bootcamp
//@route    GET /api/v1/bootcamps/id
//@access   Private
exports.getBootcamp = (req, res, next) => {
  res
    .status(200)
    .json({ success: true, msg: `get bootcamp ${req.params.id}` });
};

//@desc     Update bootcamp
//@route    PUT /api/v1/bootcamps/id
//@access   Private
exports.updateBootcamp = (req, res, next) => {
  res
    .status(200)
    .json({ success: true, msg: `update bootcamp ${req.params.id}` });
};

//@desc     Delete bootcamp
//@route    DELETE /api/v1/bootcamps/id
//@access   Private
exports.deleteBootcamp = (req, res, next) => {
  res
    .status(200)
    .json({ success: true, msg: `delete bootcamp ${req.params.id}` });
};
