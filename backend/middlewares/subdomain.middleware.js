const extractSubdomain = (req, res, next) => {
  const hostname = req.hostname;

  const parts = hostname.split(".");

  if (parts.length >= 3) {
    req.subdomain = parts[0];
  } else {
    req.subdomain = null;
  }

  next();
};

module.exports = extractSubdomain;