import AppError from "../utils/AppError.js";

const validate = (schema) => (req, res, next) => {
    const result = schema.safeParse(req.body);

    if(!result.success){
        const details = result.error.issues.map((issue) => ({
            field: issue.path.join("."),
            message: issue.message,
        }));

        return next(
            new AppError("Validation Failed", 400, details)
        );
    }

    req.body = result.data;

    next();
};

export default validate