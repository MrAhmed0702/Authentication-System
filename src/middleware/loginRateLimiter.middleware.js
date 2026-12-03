import { rateLimit } from "express-rate-limit";

const loginRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    limit: 10, // Limit each IP to 10 login requests per windowMs

    standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
    legacyHeaders: false, // Disable the `X-RateLimit-*` headers

    message: {
        success: false,
        message: "Too many login attempts from this IP, please try again after 15 minutes."
    }  
});

export default loginRateLimiter;