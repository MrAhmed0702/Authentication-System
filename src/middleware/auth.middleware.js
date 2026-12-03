import jwt from "jsonwebtoken";
import config from "../config/config.js";
import Session from "../modules/session/session.model.js";

export const authenticateAccessToken = async (req, res, next) => {
  const authHeader = req.headers["authorization"];

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "Access Token Not Found",
    });
  }

  const accessToken = authHeader.split(" ")[1];

  let decodedToken;

  // Handle JWT-specific errors separately.
  try {
    decodedToken = jwt.verify(accessToken, config.JWT_ACCESS_TOKEN_SECRET);
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired access token",
      });
    }

    return next(error);
  }

  // Database errors will be forwarded to Express 5 error handling.
  const session = await Session.findOne({
    _id: decodedToken.sessionId,
    user: decodedToken.id,
    revoked: false,
  });

  if (!session) {
    return res.status(401).json({
      success: false,
      message: "Session is no longer valid",
    });
  }

  req.user = {
    id: decodedToken.id,
    role: decodedToken.role,
    sessionId: decodedToken.sessionId,
  };

  return next();
};
