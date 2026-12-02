const errorMiddleware = (err, req, res, next) => {
    if(res.headersSent){
        return next(err);
    }

    const statusCode = err.statusCode || err.status || 500;

    const message = statusCode >= 500 ? "Internal Server Error" : err.message || "Something went wrong";

    res.status(statusCode).json({
        success: false,
        message
    })
}

export default errorMiddleware;