import AppError from "../utils/AppError";

const notFoundMiddleware = (req, res, next) => {
    next(
        new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404)
    )
}

export default notFoundMiddleware;