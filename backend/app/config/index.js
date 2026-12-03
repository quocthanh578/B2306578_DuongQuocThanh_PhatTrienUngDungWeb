const config = {
  app: {
    port: process.env.PORT || 3000,
  },
  db: {
    uri: process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/thuvien",
  },
  jwt: {
    secret: process.env.JWT_SECRET || "thuvien-dev-secret",
    expiresIn: "1d",
  },
};

module.exports = config;
