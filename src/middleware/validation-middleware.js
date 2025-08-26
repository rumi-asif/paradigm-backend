const Joi = require('joi');

function validate(schema, source = 'body') {
	return (req, res) => {
		const { error, value } = schema.validate(req[source], { abortEarly: false, stripUnknown: true });
		if (error) {
			res.status(400).json({ success: false, error: 'Validation failed', details: error.details.map(d => d.message) });
			return false;
		}
		req[source] = value;
		return true;
	};
}

const schemas = {
	login: Joi.object({
		email: Joi.string().email().required(),
		password: Joi.string().min(8).required()
	})
};

module.exports = { validate, schemas }; 