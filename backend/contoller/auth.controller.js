import { User } from '../models/user.model.js'
import bcryptjs from 'bcryptjs'
import crypto from 'crypto'
import { generateTokenandSetCookie } from '../utils/generateTokenandSetCookie.js';
import { sendForgetpPasswordEmail, sendVerificationEmail, sendWelcomeEmail, sendResetSuccessEmail } from '../mailtrap/emails.js';

export const signup = async (req, res) => {
    const { email, password, name } = req.body;
    try {
        if (!email || !password || !name) {
            throw new Error("All Fields aare required")
        }

        const userExist = await User.findOne({ email });

        if (userExist) {
            return res.status(400).json({ success: false, message: "User already exist" })

        }

        const hashPassword = await bcryptjs.hash(password, 10)



        const verificationToken = Math.floor(100000 + Math.random() * 900000).toString();
        const user = new User({
            email,
            password: hashPassword,
            name,
            verificationToken,
            verificationTokenExpireAt: Date.now() + 24 * 60 * 60 * 1000


        })
        await user.save();

        // jwt
        generateTokenandSetCookie(res, user._id)

        await sendVerificationEmail(user.email, verificationToken)

        res.status(201).json({
            success: true,
            message: "User created successfully",
            user: {
                ...user._doc,
                password: undefined
            },
        })
    } catch (error) {
        res.status(400).json({ success: false, message: error.message })
    }
}

export const verifyEmail = async (req, res) => {
    const { code } = req.body;

    try {
        const existingUser = await User.findOne({
            verificationToken: code,
            verificationTokenExpireAt: { $gt: Date.now() },
        });

        if (!existingUser) {
            return res.status(400).json({
                success: false,
                message: "Invalid or expired verification code",
            });
        }

        existingUser.isVerified = true;
        existingUser.verificationToken = undefined;
        existingUser.verificationTokenExpireAt = undefined;
        await existingUser.save();

        await sendWelcomeEmail(existingUser.email, existingUser.name);

        return res.status(200).json({
            success: true,
            message: "Email verified successfully",
        });

    } catch (error) {
        console.error("Email verification failed:", error);
        return res.status(500).json({
            success: false,
            message: "Internal Server Error",
        });
    }
};

export const login = async (req, res) => {
    const { email, password } = req.body;



    try {
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(400).json({
                success: false,
                message: "Invalid credentials",
            });
        }

        const isPasswordValid = await bcryptjs.compare(password, user.password);

        if (!isPasswordValid) {
            return res.status(400).json({
                success: false,
                message: "Invalid password",
            });
        }

        generateTokenandSetCookie(res, user._id);

        user.lastLogin = new Date();
        await user.save();

        res.status(200).json({
            success: true,
            message: "Logged in successfully",
            user: {
                ...user._doc,
                password: undefined
            }
        })

    } catch (error) {
        console.log(error)
        return res.status(500).json({
            success: false,
            message: error.message
        })
    }
}

export const forgotPassword = async (req, res) => {
    const { email } = req.body
    try {
        const user = await User.findOne({ email });

        if (!email) {
            return res.status(400).json({
                success: false,
                message: "User not exist"
            })
        }

        //   generate reset token
        const resetToken = crypto.randomBytes(20).toString("hex")
        const resetTokenExpireAt = Date.now() + 1 * 60 * 60 * 1000;

        user.resetPasswordToken = resetToken;
        user.resetPasswordExpireAt = resetTokenExpireAt;

        await user.save();

        await sendForgetpPasswordEmail(user.email, `${process.env.CLIENT_URL}/reset-password/${resetToken}`);

        return res.status(200).json({
            success: true,
            message: "Password resent link sent to your email "
        })

    } catch (error) {
        console.log(error);
        return res.status(400).json({
            success: false,
            message: error.message
        })
    }


}


export const resetPassword = async (req, res) => {
    try {
        const { token } = req.params;
        const { password } = req.body;



        // Find user by token
        const user = await User.findOne({
            resetPasswordToken: token

        });

        if (!user) {
            return res.status(400).json({
                success: false,
                message: "Invalid or expired reset token",
            });
        }



        // Expiry check
        if (!user.resetPasswordExpireAt || user.resetPasswordExpireAt < Date.now()) {
            return res.status(400).json({
                success: false,
                message: "Reset token has expired",
            });
        }

        // Hash and update password
        const hashedPassword = await bcryptjs.hash(password, 10);
        user.password = hashedPassword;

        // Clear reset fields
        user.resetPasswordToken = undefined;
        user.resetPasswordExpireAt = undefined;

        await user.save();

        // Send confirmation email
        await sendResetSuccessEmail(user.email);

        return res.status(200).json({
            success: true,
            message: "Password reset successfully",
        });

    } catch (error) {
        console.error("Error in resetPassword:", error);
        return res.status(500).json({
            success: false,
            message: "Something went wrong. Please try again.",
        });
    }
};

export const checkAuth = async (req, res)=>{
    try {
        const user = await User.findOne({_id: req.userId});
        console.log(user)
        if(!user){
            return res.status(400).json({
                success : false,
                message : "User not found" 
            })
        }




        return res.status(200).json({
        success: true,
        user:{
            ...user._doc,
            password : undefined
        }
    })
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            success : false,
            message : "Server error"
        })
    }
}

export const logout = async (req, res) => {
    res.clearCookie("token");
    res.status(200).json({
        success: true,
        message: "Logged out successfully "
    })
} 