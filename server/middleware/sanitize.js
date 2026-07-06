const cleanNoSql = (obj) => {
  if (obj && typeof obj === 'object') {
    for (const key in obj) {
      if (key.startsWith('$')) {
        delete obj[key];
      } else if (typeof obj[key] === 'object') {
        cleanNoSql(obj[key]);
      }
    }
  }
  return obj;
};

const cleanXss = (str) => {
  if (typeof str === 'string') {
    return str
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;')
      .replace(/\//g, '&#x2F;');
  }
  return str;
};

const sanitizeObjectXss = (obj) => {
  if (obj && typeof obj === 'object') {
    for (const key in obj) {
      if (typeof obj[key] === 'string') {
        obj[key] = cleanXss(obj[key]);
      } else if (typeof obj[key] === 'object') {
        sanitizeObjectXss(obj[key]);
      }
    }
  }
  return obj;
};

const sanitizeInput = (req, res, next) => {
  // Sanitize from NoSQL Injection
  req.body = cleanNoSql(req.body);
  req.query = cleanNoSql(req.query);
  req.params = cleanNoSql(req.params);

  // Sanitize from XSS (except for rich text fields if any, but tasks are simple strings)
  req.body = sanitizeObjectXss(req.body);
  req.query = sanitizeObjectXss(req.query);
  req.params = sanitizeObjectXss(req.params);

  next();
};

module.exports = { sanitizeInput };
