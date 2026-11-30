
const { body, validationResult } = require('express-validator');

// POST /api/goals
const validateCreateGoal = [
    // Name validation
    body('name')
        .isString()
        .withMessage('Name must be a string')
        .bail()
        .trim()
        .notEmpty()
        .withMessage('Name is required'),

    // Type validation
    body('type')
        .optional()
        .isIn(['goal', 'hobby'])
        .withMessage('Type must be goal or hobby'),

    // Target time validation
    body('targetTime')
        .custom(value =>
            typeof value === 'number' &&
            Number.isFinite(value) &&
            value >= 1
        )
        .withMessage('Target time must be a finite number of at least 1'),

    // Priority validation
    body('priority')
        .optional()
        .isIn(['High', 'Medium', 'Low'])
        .withMessage('Priority must be High, Medium, or Low')
];

// PUT /api/goals/:id
const validateUpdateGoal = [
    // Name validation
    body('name')
        .optional()
        .isString()
        .withMessage('Name must be a string')
        .bail()
        .trim()
        .notEmpty()
        .withMessage('Name cannot be empty'),

    // Type validation
    body('type')
        .optional()
        .isIn(['goal', 'hobby'])
        .withMessage('Type must be goal or hobby'),

    // Target time validation
    body('targetTime')
        .optional()
        .custom(value =>
            typeof value === 'number' &&
            Number.isFinite(value) &&
            value >= 1
        )
        .withMessage('Target time must be a finite number of at least 1'),

    // Priority validation
    body('priority')
        .optional()
        .isIn(['High', 'Medium', 'Low'])
        .withMessage('Priority must be High, Medium, or Low')
];

// Check validation errors
const checkGoalValidation = (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            errors: errors.array()
        });
    }

    next();
};

module.exports = {
    validateCreateGoal,
    validateUpdateGoal,
    checkGoalValidation
};
