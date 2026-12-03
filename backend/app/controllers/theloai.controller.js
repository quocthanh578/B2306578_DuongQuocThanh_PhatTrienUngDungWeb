const ApiError = require("../api-error");
const TheLoaiService = require("../services/theloai.service");
const MongoDB = require("../utils/mongodb.util");
const handleError = require("../utils/handle-error.util");

exports.create = async (req, res, next) => {
  if (!req.body?.tenTheLoai) {
    return next(new ApiError(400, "Tên thể loại không được để trống"));
  }
  try {
    const theLoaiService = new TheLoaiService(MongoDB.client);
    return res.status(201).send(await theLoaiService.create(req.body));
  } catch (error) {
    return handleError(next, error, "Có lỗi xảy ra khi tạo thể loại");
  }
};

exports.findAll = async (req, res, next) => {
  try {
    const theLoaiService = new TheLoaiService(MongoDB.client);
    const { name } = req.query;
    return res.send(
      name
        ? await theLoaiService.findByName(name)
        : await theLoaiService.find(),
    );
  } catch (error) {
    return handleError(next, error, "Có lỗi xảy ra khi lấy danh sách thể loại");
  }
};

exports.findOne = async (req, res, next) => {
  try {
    const theLoaiService = new TheLoaiService(MongoDB.client);
    const document = await theLoaiService.findById(req.params.id);
    if (!document) return next(new ApiError(404, "Không tìm thấy thể loại"));
    return res.send(document);
  } catch (error) {
    return handleError(next, error, "Có lỗi xảy ra khi lấy thể loại");
  }
};

exports.update = async (req, res, next) => {
  if (Object.keys(req.body ?? {}).length === 0) {
    return next(new ApiError(400, "Dữ liệu cập nhật không được để trống"));
  }
  try {
    const theLoaiService = new TheLoaiService(MongoDB.client);
    const document = await theLoaiService.update(req.params.id, req.body);
    if (!document) return next(new ApiError(404, "Không tìm thấy thể loại"));
    return res.send(document);
  } catch (error) {
    return handleError(next, error, "Có lỗi xảy ra khi cập nhật thể loại");
  }
};

exports.delete = async (req, res, next) => {
  try {
    const theLoaiService = new TheLoaiService(MongoDB.client);
    const result = await theLoaiService.delete(req.params.id);
    if (!result) return next(new ApiError(404, "Không tìm thấy thể loại"));
    if (result.inUse) {
      return next(new ApiError(409, "Thể loại đang có sách, không thể xoá"));
    }
    return res.send({ message: "Đã xoá thể loại" });
  } catch (error) {
    return handleError(next, error, "Có lỗi xảy ra khi xoá thể loại");
  }
};
