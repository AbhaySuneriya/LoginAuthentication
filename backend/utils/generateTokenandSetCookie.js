import jwt from 'jsonwebtoken'

// Define a function that takes in a response object `res` and a `userId`
// This function will generate a JWT token and set it in a cookie
export const generateTokenandSetCookie = (res, userId) =>{

       // Check if secret key is available
    if (!process.env.JWT_SECRET) {
        throw new Error("JWT_SECRET is not defined in environment variables");
    }

    
        // Generate a JWT token containing the userId as the payload
    // - `process.env.JWT_SECRET` is your secret key stored in the environment (used for signing the token)
    // - `expiresIn: "7d"` means the token will expire in 7 days
    const token = jwt.sign(
        { userId },                  // Payload: data to embed in the token
        process.env.JWT_SECRET,      // Secret key to sign the token
        {
            expiresIn: "7d",         // Token expiration duration
        }
    );


       // Set the token in a cookie named "token"
    // This cookie will be sent to the client and stored in the browser
    res.cookie("token", token, {
        httpOnly: true,                      // This prevents client-side JavaScript from accessing the cookie (adds security)
        secure: process.env.NODE_ENV === "production", // Cookie is only sent over HTTPS in production (secure mode)
        sameSite: "strict",                  // Helps prevent CSRF attacks by restricting cross-site requests
        maxAge: 7 * 24 * 60 * 60 * 1000,     // Cookie's lifespan: 7 days (in milliseconds)
    });

    return token;
}