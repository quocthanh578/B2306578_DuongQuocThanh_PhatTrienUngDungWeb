const MuonSachService = require("../services/muonsach.service");
const MongoDB = require("../utils/mongodb.util");
const handleError = require("../utils/handle-error.util");

const getService = () => new MuonSachService(MongoDB.client);

exports.create = async (req, res, next) => {
  try {
    const phieu = await getService().dangKy(req.user.id, req.body ?? {});
    return res.status(201).send(phieu);
  } catch (error) {
    return handleError(next, error, "Có lỗi xảy ra khi đăng ký mượn sách");
  }
};

exports.findAll = async (req, res, next) => {
  try {
    return res.send(await getService().find({ keyword: req.query.search }));
  } catch (error) {
    return handleError(
      next,
      error,
      "Có lỗi xảy ra khi lấy danh sách phiếu mượn",
    );
  }
};

exports.findMine = async (req, res, next) => {
  try {
    return res.send(await getService().find({ maDocGia: req.user.id }));
  } catch (error) {
    return handleError(next, error, "Có lỗi xảy ra khi lấy lịch sử mượn sách");
  }
};

exports.duyet = async (req, res, next) => {
  try {
    return res.send(await getService().duyet(req.params.id, req.user.id));
  } catch (error) {
    return handleError(next, error, "Có lỗi xảy ra khi duyệt phiếu mượn");
  }
};

exports.tra = async (req, res, next) => {
  try {
    return res.send(await getService().tra(req.params.id, req.user));
  } catch (error) {
    return handleError(next, error, "Có lỗi xảy ra khi trả sách");
  }
};

exports.update = async (req, res, next) => {
  try {
    return res.send(await getService().update(req.params.id, req.body ?? {}));
  } catch (error) {
    return handleError(next, error, "Có lỗi xảy ra khi cập nhật phiếu mượn");
  }
};

exports.delete = async (req, res, next) => {
  try {
    await getService().delete(req.params.id, req.user);
    return res.send({ message: "Đã xoá phiếu mượn" });
  } catch (error) {
    return handleError(next, error, "Có lỗi xảy ra khi xoá phiếu mượn");
  }
};
