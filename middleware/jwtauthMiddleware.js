const jwt = require("jsonwebtoken");

const generateToken = (userData) => {
    return jwt.sign(userData, process.env.JWT_SECRET, { expiresIn: 21600 }); // 6 hours
}

/**
 * verifyJWT middleware with optional role check
 * @param {string | string[]} roles - roles allowed to access the route
 */
const verifyJWT = (roles = []) => {
    // normalize roles to array
    if (typeof roles === 'string') roles = [roles];

    return (req, res, next) => {
        try {
            const authHeader = req.headers.authorization;

            if (!authHeader) {
                return res.status(401).json({ error: "Authorization Header not found" });
            }

            // Extract token
            const token = authHeader.split(" ")[1];
            if (!token) {
                return res.status(401).json({ error: "Token not found" });
            }

            const decodedJWT = jwt.verify(token, process.env.JWT_SECRET);

            // Attach decoded info to request
            req.myUserPayload = decodedJWT;

            // Role-based check
            if (roles.length && !roles.includes(decodedJWT.role)) {
                return res.status(403).json({ error: "Forbidden: Insufficient role" });
            }

            next(); // move forward to the route
        } catch (err) {
            res.status(401).json({ error: "Invalid token" });
        }
    }
}

module.exports = { verifyJWT, generateToken };
