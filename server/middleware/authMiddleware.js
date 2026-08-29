const protectAdmin = (req, res, next) => {
  // Temporary: authentication disabled for open access
  next();
};

module.exports = protectAdmin;