const ApiError = require("../api-error");
const TacGiaService = require("../services/tacgia.service");
const MongoDB = require("../utils/mongodb.util");
const handleError = require("../utils/handle-error.util");

exports.create = async (req, res, next) => {
  if (!req.body?.tenTacGia) {
    return next(new ApiError(400, "Họ tên tác giả không được để trống"));
  }
  try {
    const tacGiaService = new TacGiaService(MongoDB.client);
    return res.status(201).send(await tacGiaService.create(req.body));
  } catch (error) {
    return handleError(next, error, "Có lỗi xảy ra khi thêm tên tác giả");
  }
};

exports.findAll = async (req, res, next) => {
  try {
    const tacGiaService = new TacGiaService(MongoDB.client);
    const { name } = req.query;
    return res.send(
      name ? await tacGiaService.findByName(name) : await tacGiaService.find(),
    );
  } catch (error) {
    return handleError(next, error, "Có lỗi xảy ra khi lấy danh sách tác giả");
  }
};

exports.findOne = async (req, res, next) => {
  try {
    const tacGiaService = new TacGiaService(MongoDB.client);
    const document = await tacGiaService.findById(req.params.id);
    if (!document) return next(new ApiError(404, "Không tìm thấy tên tác giả"));
    return res.send(document);
  } catch (error) {
    return handleError(next, error, "Có lỗi xảy ra khi lấy tên tác giả");
  }
};

exports.update = async (req, res, next) => {
  if (Object.keys(req.body ?? {}).length === 0) {
    return next(new ApiError(400, "Dữ liệu cập nhật không được để trống"));
  }
  try {
    const tacGiaService = new TacGiaService(MongoDB.client);
    const document = await tacGiaService.update(req.params.id, req.body);
    if (!document) return next(new ApiError(404, "Không tìm thấy tên tác giả"));
    return res.send(document);
  } catch (error) {
    return handleError(next, error, "Có lỗi xảy ra khi cập nhật tên tác giả");
  }
};

exports.delete = async (req, res, next) => {
  try {
    const tacGiaService = new TacGiaService(MongoDB.client);
    const result = await tacGiaService.delete(req.params.id);
    if (!result) return next(new ApiError(404, "Không tìm thấy tác giả"));
    if (result.inUse) {
      return next(new ApiError(409, "Tác giả đang có sách, không thể xoá"));
    }
    return res.send({ message: "Đã xoá tên tác giả" });
  } catch (error) {
    return handleError(next, error, "Có lỗi xảy ra khi xoá tên tác giả");
  }
};
