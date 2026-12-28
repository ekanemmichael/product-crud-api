const rules = {
  name: {
    isValid: (v) => typeof v === 'string' && v.trim() !== '',
    message: 'name must be a non-empty string',
  },
  price: {
    isValid: (v) => Number.isFinite(v) && v >= 0,
    message: 'price must be a non-negative number',
  },
  description: {
    isValid: (v) => typeof v === 'string',
    message: 'description must be a string',
  },
  quantity: {
    isValid: (v) => Number.isInteger(v) && v >= 0,
    message: 'quantity must be a non-negative integer',
  },
};

// Returns the recognised fields in `data` and any validation errors.
// Unknown fields (including id and timestamps) are ignored.
function validateProduct(body, { required = [] } = {}) {
  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    return { data: {}, errors: ['request body must be a JSON object'] };
  }

  const data = {};
  const errors = [];

  for (const [field, rule] of Object.entries(rules)) {
    const value = body[field];
    if (value === undefined) {
      if (required.includes(field)) errors.push(`${field} is required`);
    } else if (!rule.isValid(value)) {
      errors.push(rule.message);
    } else {
      data[field] = field === 'name' ? value.trim() : value;
    }
  }

  return { data, errors };
}

module.exports = { validateProduct };
