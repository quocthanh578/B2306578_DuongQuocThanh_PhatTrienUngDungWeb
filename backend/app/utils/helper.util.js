const { ObjectId } = require("mongodb");

exports.toObjectId = (id) =>
  /^[0-9a-fA-F]{24}$/.test(String(id)) ? new ObjectId(String(id)) : null;

exports.escapeRegex = (text) =>
  String(text).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

exports.removeUndefined = (object) => {
  Object.keys(object).forEach(
    (key) => object[key] === undefined && delete object[key],
  );
  return object;
};
