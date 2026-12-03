import jwt from "jsonwebtoken";
import config from "../config/config.js";
import Session from "../modules/session/session.model.js";

export const authenticateAccessToken = async (req, res, next) => {
  try {
    const authHeader = req.headers["authorization"];

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Access Token Not Found",
      });
    }

    const accessToken = authHeader.split(" ")[1];

    const decodedToken = jwt.verify(
      accessToken,
      config.JWT_ACCESS_TOKEN_SECRET,
    );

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

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired access token",
    });
  }
};
