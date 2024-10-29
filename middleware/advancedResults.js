const advancedResults = (model, populate) => async (req, res, next) => {
  let query;
  const copiedQuery = { ...req.query };
  const fields = ['select', 'sort', 'page', 'limit'];
  fields.forEach((param) => delete copiedQuery[param]);

  let queryString = JSON.stringify(copiedQuery);
  queryString = queryString.replace(
    /\b(lt|lte|gt|gte|eq|in)\b/g,
    (match) => `$${match}`
  );
  query = model.find(JSON.parse(queryString));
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
  const totalDocument = await model.countDocuments({});

  query = query.skip(startIndex).limit(limit);
  if (populate) {
    query = query.populate(populate);
  }

  const results = await query;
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
  res.advancedResults = {
    success: true,
    count: results.length,
    pagination,
    data: results,
  };

  next();
};

module.exports = advancedResults;
