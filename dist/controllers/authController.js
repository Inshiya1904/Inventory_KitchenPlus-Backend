"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.resetPassword = exports.forgotPassword = exports.createUser = exports.login = exports.initializeAdmin = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const crypto_1 = __importDefault(require("crypto"));
const userModel_1 = __importDefault(require("../models/userModel"));
const nodemailer_1 = __importDefault(require("nodemailer"));
// Token generator
const generateToken = (id, role) => jsonwebtoken_1.default.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: "1d" });
// 🧱 Initialize admin (if not exists)
const initializeAdmin = async () => {
    const adminEmail = process.env.ADMIN_EMAIL;
    const existingAdmin = await userModel_1.default.findOne({ email: adminEmail });
    if (!existingAdmin) {
        await userModel_1.default.create({
            name: "Super Admin",
            email: adminEmail,
            password: process.env.ADMIN_PASSWORD || "Admin@123",
            role: "admin"
        });
        console.log(`✅ Admin created: ${adminEmail}`);
    }
};
exports.initializeAdmin = initializeAdmin;
// 🧑‍💼 Admin Login
const login = async (req, res) => {
    const { email, password } = req.body;
    const user = await userModel_1.default.findOne({ email });
    if (!user)
        return res.status(404).json({ message: "User not found" });
    const isMatch = await user.comparePassword(password);
    if (!isMatch)
        return res.status(401).json({ message: "Invalid password" });
    const token = generateToken(user.id.toString(), user.role);
    res.json({ message: "Login successful", token, role: user.role });
};
exports.login = login;
// 👨‍🏫 Admin Creates Manager/Staff
const createUser = async (req, res) => {
    const { name, email, password, role } = req.body;
    if (role === "admin")
        return res.status(403).json({ message: "Cannot create another admin" });
    const exists = await userModel_1.default.findOne({ email });
    if (exists)
        return res.status(400).json({ message: "Email already exists" });
    const user = await userModel_1.default.create({ name, email, password, role });
    res.status(201).json({ message: `${role} created successfully`, user });
};
exports.createUser = createUser;
// ✉️ Forgot Password
const forgotPassword = async (req, res) => {
    const { email } = req.body;
    const user = await userModel_1.default.findOne({ email });
    if (!user)
        return res.status(404).json({ message: "Email not registered" });
    const resetToken = crypto_1.default.randomBytes(20).toString("hex");
    user.resetPasswordToken = resetToken;
    user.resetPasswordExpire = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();
    const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;
    // send email
    const transporter = nodemailer_1.default.createTransport({
        service: "gmail",
        auth: {
            user: process.env.SMTP_EMAIL,
            pass: process.env.SMTP_PASS
        }
    });
    await transporter.sendMail({
        from: process.env.SMTP_EMAIL,
        to: email,
        subject: "Password Reset Request",
        html: `
      <h2>Password Reset Request</h2>
      <p>Click below to reset your password:</p>
      <a href="${resetUrl}">Reset Password</a>
      <p>This link will expire in 10 minutes.</p>
    `
    });
    res.json({ message: "Reset password link sent to your email" });
};
exports.forgotPassword = forgotPassword;
// 🔒 Reset Password
const resetPassword = async (req, res) => {
    const { token } = req.params;
    const { password } = req.body;
    const user = await userModel_1.default.findOne({
        resetPasswordToken: token,
        resetPasswordExpire: { $gt: Date.now() }
    });
    if (!user)
        return res.status(400).json({ message: "Invalid or expired reset token" });
    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();
    res.json({ message: "Password updated successfully" });
};
exports.resetPassword = resetPassword;
