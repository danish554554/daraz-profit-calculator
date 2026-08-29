const protectAdmin = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      message: "Unauthorized. No token provided."
    });
  }

  const token = authHeader.split(" ")[1];

  if (token !== process.env.ADMIN_TOKEN) {
    return res.status(401).json({
      message: "Unauthorized. Invalid token."
    });
  }

  next();
};

module.exports = protectAdmin;