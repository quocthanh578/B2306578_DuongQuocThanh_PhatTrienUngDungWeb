const ApiError = require("../api-error");
const SachService = require("../services/sach.service");
const MongoDB = require("../utils/mongodb.util");
const handleError = require("../utils/handle-error.util");
const { toObjectId } = require("../utils/helper.util");

function validateSach(body = {}, isCreate) {
  if (isCreate && !body.tenSach) return "Tên sách không được để trống";
  for (const field of ["maTacGia", "maTheLoai", "maNhaXuatBan"]) {
    if (isCreate && !body[field])
      return "Phải chọn tác giả, thể loại và nhà xuất bản";
    if (body[field] && !toObjectId(body[field]))
      return "Mã tác giả, thể loại hoặc NXB không hợp lệ";
  }
  for (const field of ["soQuyen", "namXuatBan"]) {
    if (
      body[field] !== undefined &&
      (!Number.isInteger(Number(body[field])) || Number(body[field]) < 0)
    ) {
      return "Số quyển và năm xuất bản phải là số nguyên không âm";
    }
  }
  return null;
}

exports.create = async (req, res, next) => {
  const message = validateSach(req.body, true);
  if (message) return next(new ApiError(400, message));
  try {
    const sachService = new SachService(MongoDB.client);
    return res.status(201).send(await sachService.create(req.body));
  } catch (error) {
    return handleError(next, error, "Có lỗi xảy ra khi thêm sách");
  }
};

exports.findAll = async (req, res, next) => {
  try {
    const sachService = new SachService(MongoDB.client);
    return res.send(await sachService.find(req.query.search));
  } catch (error) {
    return handleError(next, error, "Có lỗi xảy ra khi lấy danh sách sách");
  }
};

exports.findOne = async (req, res, next) => {
  try {
    const sachService = new SachService(MongoDB.client);
    const document = await sachService.findById(req.params.id);
    if (!document) return next(new ApiError(404, "Không tìm thấy sách"));
    return res.send(document);
  } catch (error) {
    return handleError(next, error, "Có lỗi xảy ra khi lấy thông tin sách");
  }
};

exports.update = async (req, res, next) => {
  if (Object.keys(req.body ?? {}).length === 0) {
    return next(new ApiError(400, "Dữ liệu cập nhật không được để trống"));
  }
  const message = validateSach(req.body, false);
  if (message) return next(new ApiError(400, message));
  try {
    const sachService = new SachService(MongoDB.client);
    const document = await sachService.update(req.params.id, req.body);
    if (!document) return next(new ApiError(404, "Không tìm thấy sách"));
    return res.send(document);
  } catch (error) {
    return handleError(next, error, "Có lỗi xảy ra khi cập nhật sách");
  }
};

exports.delete = async (req, res, next) => {
  try {
    const sachService = new SachService(MongoDB.client);
    const result = await sachService.delete(req.params.id);
    if (!result) return next(new ApiError(404, "Không tìm thấy sách"));
    if (result.inUse) {
      return next(
        new ApiError(
          409,
          "Sách đang có người đăng ký hoặc đang mượn, không thể xoá",
        ),
      );
    }
    return res.send({ message: "Đã xoá sách" });
  } catch (error) {
    return handleError(next, error, "Có lỗi xảy ra khi xoá sách");
  }
};
