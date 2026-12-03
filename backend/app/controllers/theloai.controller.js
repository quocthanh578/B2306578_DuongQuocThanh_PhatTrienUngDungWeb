const ApiError = require("../api-error");
const TheLoaiService = require("../services/theloai.service");
const MongoDB = require("../utils/mongodb.util");

exports.create = async (req, res, next) => {
  if (!req.body?.tenTheLoai) {
    return next(new ApiError(400, "Tên thể loại không được để trống"));
  }

  try {
    const theLoaiService = new TheLoaiService(MongoDB.client);
    const document = await theLoaiService.create(req.body);
    return res.status(201).send(document);
  } catch (error) {
    return next(new ApiError(500, "Có lỗi xảy ra khi tạo thể loại"));
  }
};

exports.findAll = async (req, res, next) => {
  try {
    const theLoaiService = new TheLoaiService(MongoDB.client);
    const documents = await theLoaiService.findAll();
    return res.send(documents);
  } catch (error) {
    return next(new ApiError(500, "Có lỗi xảy ra khi lấy danh sách thể loại"));
  }
};
