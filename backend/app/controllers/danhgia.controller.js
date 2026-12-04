const DanhGiaService = require("../services/danhgia.service");
const MongoDB = require("../utils/mongodb.util");
const handleError = require("../utils/handle-error.util");

const getService = () => new DanhGiaService(MongoDB.client);

exports.create = async (req, res, next) => {
  try {
    const danhGia = await getService().create(req.user.id, req.body ?? {});
    return res.status(201).send(danhGia);
  } catch (error) {
    return handleError(next, error, "Có lỗi xảy ra khi gửi đánh giá");
  }
};

exports.findBySach = async (req, res, next) => {
  try {
    return res.send(await getService().findBySach(req.params.maSach));
  } catch (error) {
    return handleError(next, error, "Có lỗi xảy ra khi lấy đánh giá của sách");
  }
};

exports.findMine = async (req, res, next) => {
  try {
    return res.send(await getService().findByDocGia(req.user.id));
  } catch (error) {
    return handleError(next, error, "Có lỗi xảy ra khi lấy đánh giá của bạn");
  }
};

exports.findAll = async (req, res, next) => {
  try {
    return res.send(await getService().findAll(req.query.search));
  } catch (error) {
    return handleError(next, error, "Có lỗi xảy ra khi lấy danh sách đánh giá");
  }
};

exports.delete = async (req, res, next) => {
  try {
    await getService().delete(req.params.id, req.user);
    return res.send({ message: "Đã xoá đánh giá" });
  } catch (error) {
    return handleError(next, error, "Có lỗi xảy ra khi xoá đánh giá");
  }
};
