const { generateOtp, sendCodeByEmail } = require("../utils/verificationByOtp.js");
const crypto = require('crypto');
const User = require("../models/user.js");
const Otp = require("../models/Otp.js");
const { generateToken } = require("../middleware/jwtauthMiddleware.js");

// -------------------- LOGIN --------------------
const loginAuth = async (req, res) => {
    const { username, password } = req.body;
    try {
        const user = await User.findOne({ email:username });
        if (!user || !(await user.comparePassword(password))) {
            return res.status(401).json({ error: "Invalid username or password" });
        }

        const payload = { id: user.id };
        const token = generateToken(payload);

        res.json({ message: "Login Successfully", status: true, token });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// -------------------- REGISTER --------------------
const registerUser = async (req, res) => {
    try {
        const user = new User(req.body);
        const responseUser = await user.save();
        res.status(200).json({ message: "User Register Successfully", status: true, response: responseUser });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// -------------------- FORGOT PASSWORD --------------------
const forgotPwd = async (req, res) => {
    try {
        const { username } = req.body;

        // Find the existing user
        const user = await User.findOne({ email: username });
        if (!user) return res.status(401).json({ error: "Invalid Username" });

        const otp = generateOtp();
        const token = crypto.randomBytes(20).toString("hex");
        const expires = Date.now() + 10 * 60 * 1000; // 10 mins

        // Save OTP + token + expiry in user document
        user.resetPasswordToken = token;
        user.resetPasswordExpires = expires;
        await user.save(); // no need to pass name/password/role etc.

        // Save OTP in separate collection
        await Otp.create({ email: username, otp });

        sendCodeByEmail(username, otp);

        res.status(200).json({ status: true, response: `OTP sent successfully to ${username}` });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};


// -------------------- VERIFY OTP --------------------
const verifyOTP = async (req, res) => {
    try {
        const { username, otp } = req.body;
        const otpDoc = await Otp.findOne({ email: username, otp });
        if (!otpDoc) return res.status(401).json({ error: "Invalid or expired OTP" });

        const user = await User.findOne({ email: username });
        if (!user) return res.status(401).json({ error: "User not found" });

        // OTP valid → keep the reset token and expiry
        user.resetPasswordExpires = Date.now() + 10 * 60 * 1000; // refresh expiry
        await user.save();

        // Delete OTP after verification
        await Otp.deleteMany({ email: username });

        res.status(200).json({ 
            status: true, 
            response: "OTP confirmed. You can now reset your password.",
            resetToken: user.resetPasswordToken
        });
    } catch (err) {
        res.status(500).json({ error: "Server error" });
    }
};

// -------------------- CREATE NEW PASSWORD --------------------
const createNewPwd = async (req, res) => {
    try {
        const { username, password, confirmpassword, resetToken } = req.body;

        if (password !== confirmpassword) {
            return res.status(401).json({ error: "Passwords do not match" });
        }

        const user = await User.findOne({ email:username });
        if (!user) return res.status(401).json({ error: "Invalid Username" });

        // Check reset token and expiry
        if (!resetToken || resetToken !== user.resetPasswordToken || Date.now() > user.resetPasswordExpires) {
            return res.status(401).json({ error: "Invalid or expired reset token" });
        }

        // Update password and clear reset fields
        user.password = password;
        user.resetPasswordToken = null;
        user.resetPasswordExpires = null;
        await user.save();

        res.status(200).json({ status: true, response: "Password successfully changed." });
    } catch (err) {
        res.status(500).json({ error: "Server error" });
    }
};


// -------------------- UPDATE USER --------------------
const updateUser = async (req, res) => {
    try {
        const userId = req.params.id;
        const updateData = req.body;

        const updatedUser = await User.findByIdAndUpdate(
            userId,
            updateData,
            { new: true, runValidators: true }
        );

        if (!updatedUser) {
            return res.status(404).json({ message: "User not found", status: false });
        }

        res.status(200).json({ message: "User updated successfully", status: true, response: updatedUser });
    } catch (error) {
        res.status(500).json({ message: error.message, status: false });
    }
};

module.exports = { loginAuth, registerUser, forgotPwd, verifyOTP, createNewPwd, updateUser };
