const ApiError = require("../api-error");
const NhaXuatBanService = require("../services/nhaxuatban.service");
const MongoDB = require("../utils/mongodb.util");
const handleError = require("../utils/handle-error.util");

exports.create = async (req, res, next) => {
  if (!req.body?.tenNhaXuatBan) {
    return next(new ApiError(400, "Tên nhà xuất bản không được để trống"));
  }
  try {
    const nhaXuatBanService = new NhaXuatBanService(MongoDB.client);
    return res.status(201).send(await nhaXuatBanService.create(req.body));
  } catch (error) {
    return handleError(next, error, "Có lỗi xảy ra khi thêm tên nhà xuất bản");
  }
};

exports.findAll = async (req, res, next) => {
  try {
    const nhaXuatBanService = new NhaXuatBanService(MongoDB.client);
    const { name } = req.query;
    return res.send(
      name
        ? await nhaXuatBanService.findByName(name)
        : await nhaXuatBanService.find(),
    );
  } catch (error) {
    return handleError(
      next,
      error,
      "Có lỗi xảy ra khi lấy danh sách nhà xuất bản",
    );
  }
};

exports.findOne = async (req, res, next) => {
  try {
    const nhaXuatBanService = new NhaXuatBanService(MongoDB.client);
    const document = await nhaXuatBanService.findById(req.params.id);
    if (!document)
      return next(new ApiError(404, "Không tìm thấy nhà xuất bản"));
    return res.send(document);
  } catch (error) {
    return handleError(next, error, "Có lỗi xảy ra khi lấy tên nhà xuất bản");
  }
};

exports.update = async (req, res, next) => {
  if (Object.keys(req.body ?? {}).length === 0) {
    return next(new ApiError(400, "Dữ liệu cập nhật không được để trống"));
  }
  try {
    const nhaXuatBanService = new NhaXuatBanService(MongoDB.client);
    const document = await nhaXuatBanService.update(req.params.id, req.body);
    if (!document)
      return next(new ApiError(404, "Không tìm thấy tên nhà xuất bản"));
    return res.send(document);
  } catch (error) {
    return handleError(
      next,
      error,
      "Có lỗi xảy ra khi cập nhật tên nhà xuất bản",
    );
  }
};

exports.delete = async (req, res, next) => {
  try {
    const nhaXuatBanService = new NhaXuatBanService(MongoDB.client);
    const result = await nhaXuatBanService.delete(req.params.id);
    if (!result)
      return next(new ApiError(404, "Không tìm thấy tên nhà xuất bản"));
    if (result.inUse) {
      return next(
        new ApiError(409, "Nhà xuất bản đang có sách, không thể xoá"),
      );
    }
    return res.send({ message: "Đã xoá tên nhà xuất bản" });
  } catch (error) {
    return handleError(next, error, "Có lỗi xảy ra khi xoá tên nhà xuất bản");
  }
};
