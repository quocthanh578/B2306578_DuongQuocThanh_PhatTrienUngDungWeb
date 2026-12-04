const ThongKeService = require("../services/thongke.service");
const MongoDB = require("../utils/mongodb.util");
const handleError = require("../utils/handle-error.util");

exports.tongQuan = async (req, res, next) => {
  try {
    const thongKeService = new ThongKeService(MongoDB.client);
    return res.send(await thongKeService.tongQuan());
  } catch (error) {
    return handleError(next, error, "Có lỗi xảy ra khi lấy số liệu thống kê");
  }
};
