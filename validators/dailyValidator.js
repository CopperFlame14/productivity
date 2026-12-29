const {body , query,  validationResult} = require('express-validator');

const validateDailyRecord = [

    // object validation 
    body('tasks').custom(value => {
        return value !== null  && typeof value === 'object'  &&  !Array.isArray(value);
    }).withMessage('Tasks must be an object').bail(),

    body('tasks.workout').custom(value => {
        return value !== null && typeof value === 'object' && !Array.isArray(value);
    }).withMessage('Workout tasks must be an object'),

     body('tasks.leetcode').custom(value => {
        return value !== null && typeof value === 'object' && !Array.isArray(value);
    }).withMessage('Leetcode tasks must be an object'),

     body('tasks.project').custom(value => {
        return value !== null && typeof value === 'object' && !Array.isArray(value);
    }).withMessage('project tasks must be an object'),

     body('tasks.study').custom(value => {
        return value !== null && typeof value === 'object' && !Array.isArray(value);
    }).withMessage('Study tasks must be an object'),

     body('tasks.water').custom(value => {
        return value !== null && typeof value === 'object' && !Array.isArray(value);
    }).withMessage('Water tasks must be an object'),

    //boolean validation
    body('tasks.workout.completed')
    .isBoolean({ strict: true })
    .withMessage('Workout completed must be a boolean'),

    body('tasks.leetcode.completed')
    .isBoolean({ strict: true })
    .withMessage('Leetcode completed must be a boolean'),

    body('tasks.project.completed')
    .isBoolean({ strict: true })
    .withMessage('Project completed must be a boolean'),

    body('tasks.study.completed')
    .isBoolean({ strict: true })
    .withMessage('Study completed must be a boolean'),

    body('tasks.water.completed')
    .isBoolean({ strict: true })
    .withMessage('Water completed must be a boolean'),

  // numeric validation
  body('tasks.workout.minutes')
    .custom(value =>
        typeof value === 'number' &&
        Number.isFinite(value) &&
        value >= 0
    )
    .withMessage('Workout minutes must be a finite non-negative number'),

    body('tasks.leetcode.problemsSolved')
    .custom(value =>
        typeof value === 'number' &&
        Number.isFinite(value) &&
        value >= 0
    )
    .withMessage('leetcode problemSolved must be a finite non-negative number'),

    body('tasks.project.minutes')
    .custom(value =>
        typeof value === 'number' &&
        Number.isFinite(value) &&
        value >= 0
    )
    .withMessage('project minutes must be a finite non-negative number'),

    body('tasks.study.minutes')
    .custom(value =>
        typeof value === 'number' &&
        Number.isFinite(value) &&
        value >= 0
    )
    .withMessage('study minutes must be a finite non-negative number'),

    body('tasks.water.glasses')
    .custom(value =>
        typeof value === 'number' &&
        Number.isFinite(value) &&
        value >= 0
    )
    .withMessage('Water glasses must be a finite non-negative number'),

    // bonus validation
   body('tasks.workout.bonusMinutes')
   .custom(value => 
        typeof value === 'number' &&
        Number.isFinite(value) &&
        value >= 0
   )
   .withMessage('Workout bonusMinutes must be a finite non-negative number'),

    body('tasks.leetcode.bonusProblems')
   .custom(value => 
        typeof value === 'number' &&
        Number.isFinite(value) &&
        value >= 0
   )
   .withMessage('Leetcode bonusProblems must be a finite non-negative number'),

    body('tasks.project.bonusMinutes')
   .custom(value => 
        typeof value === 'number' &&
        Number.isFinite(value) &&
        value >= 0
   )
   .withMessage('project bonusMinutes must be a finite non-negative number'),

    body('tasks.study.bonusMinutes')
   .custom(value => 
        typeof value === 'number' &&
        Number.isFinite(value) &&
        value >= 0
   )
   .withMessage('Study bonusMinutes must be a finite non-negative number'),

   // date validation
    body('date')
    .optional()
    .isISO8601({ strict: true })
    .withMessage('Date must be a valid ISO 8601 date'),


]

const validateHistoryQuery =  [

    // days history validation
   query('days')
    .optional()
    .isInt({ min: 1, max: 365 })
    .withMessage('Days must be an integer between 1 and 365'),
];


const checkValidation = (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            errors: errors.array()
        });
    }

    next();
};

module.exports = {validateDailyRecord, checkValidation, validateHistoryQuery};