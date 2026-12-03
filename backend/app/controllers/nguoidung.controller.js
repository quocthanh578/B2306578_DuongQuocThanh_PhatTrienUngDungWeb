const ApiError = require("../api-error");
const NguoiDungService = require("../services/nguoidung.service");
const MongoDB = require("../utils/mongodb.util");
const handleError = require("../utils/handle-error.util");

module.exports = (loai) => {
  const getService = () => new NguoiDungService(MongoDB.client, loai);
  const ten = loai === "docgia" ? "độc giả" : "nhân viên";

  return {
    create: async (req, res, next) => {
      try {
        return res.status(201).send(await getService().create(req.body ?? {}));
      } catch (error) {
        return handleError(next, error, `Có lỗi xảy ra khi thêm ${ten}`);
      }
    },

    findAll: async (req, res, next) => {
      try {
        return res.send(await getService().find(req.query.search));
      } catch (error) {
        return handleError(
          next,
          error,
          `Có lỗi xảy ra khi lấy danh sách ${ten}`,
        );
      }
    },

    findOne: async (req, res, next) => {
      try {
        const document = await getService().findById(req.params.id);
        if (!document) return next(new ApiError(404, `Không tìm thấy ${ten}`));
        return res.send(document);
      } catch (error) {
        return handleError(
          next,
          error,
          `Có lỗi xảy ra khi lấy thông tin ${ten}`,
        );
      }
    },

    update: async (req, res, next) => {
      try {
        const document = await getService().update(
          req.params.id,
          req.body ?? {},
        );
        if (!document) return next(new ApiError(404, `Không tìm thấy ${ten}`));
        return res.send(document);
      } catch (error) {
        return handleError(next, error, `Có lỗi xảy ra khi cập nhật ${ten}`);
      }
    },

    updateMe: async (req, res, next) => {
      try {
        const document = await getService().update(
          req.user.id,
          req.body ?? {},
          {
            selfService: true,
          },
        );
        if (!document) return next(new ApiError(404, `Không tìm thấy ${ten}`));
        return res.send(document);
      } catch (error) {
        return handleError(next, error, "Có lỗi xảy ra khi cập nhật hồ sơ");
      }
    },

    delete: async (req, res, next) => {
      if (req.params.id === req.user.id) {
        return next(
          new ApiError(400, "Không thể tự xoá tài khoản đang đăng nhập"),
        );
      }
      try {
        const result = await getService().delete(req.params.id);
        if (!result) return next(new ApiError(404, `Không tìm thấy ${ten}`));
        return res.send({ message: `Đã xoá ${ten}` });
      } catch (error) {
        return handleError(next, error, `Có lỗi xảy ra khi xoá ${ten}`);
      }
    },
  };
};
