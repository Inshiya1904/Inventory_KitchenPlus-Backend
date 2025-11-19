"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAllUsers = exports.resetPassword = exports.forgotPassword = exports.createUser = exports.login = exports.initializeAdmin = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const crypto_1 = __importDefault(require("crypto"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const userModel_1 = __importDefault(require("../models/userModel"));
const nodemailer_1 = __importDefault(require("nodemailer"));
// 🔒 Strong Password Validation Function
const isStrongPassword = (password) => {
    const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])[A-Za-z\d!@#$%^&*]{8,}$/;
    return regex.test(password);
};
// 🔑 Token Generator
const generateToken = (id, role) => jsonwebtoken_1.default.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: "1d" });
// 🧱 Initialize Admin (Only if not exists)
const initializeAdmin = async () => {
    const adminEmail = process.env.ADMIN_EMAIL;
    const adminPassword = process.env.ADMIN_PASSWORD || "Admin@123";
    const existingAdmin = await userModel_1.default.findOne({ email: adminEmail });
    if (!existingAdmin) {
        // ✅ Validate password
        if (!isStrongPassword(adminPassword)) {
            console.error("❌ ADMIN_PASSWORD is weak. Must include upper, lower, number, and special char (min 8 chars).");
            process.exit(1);
        }
        // ✅ Hash password
        const hashedPassword = await bcryptjs_1.default.hash(adminPassword, 10);
        await userModel_1.default.create({
            name: "Super Admin",
            email: adminEmail,
            password: hashedPassword,
            role: "admin",
        });
        console.log(`✅ Admin created successfully: ${adminEmail}`);
    }
};
exports.initializeAdmin = initializeAdmin;
// 🧑‍💼 Admin Login
const login = async (req, res) => {
    const { email, password } = req.body;
    const user = await userModel_1.default.findOne({ email });
    if (!user)
        return res.status(404).json({ message: "User not found" });
    // ✅ Validate password format before checking hash
    if (!isStrongPassword(password)) {
        return res.status(400).json({
            message: "Password must be at least 8 chars long, include uppercase, lowercase, number, and special character.",
        });
    }
    const isMatch = await bcryptjs_1.default.compare(password, user.password);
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
    // ✅ Validate password
    if (!isStrongPassword(password)) {
        return res.status(400).json({
            message: "Password must be at least 8 chars long, include uppercase, lowercase, number, and special character.",
        });
    }
    // ✅ Hash password before save
    const hashedPassword = await bcryptjs_1.default.hash(password, 10);
    const user = await userModel_1.default.create({
        name,
        email,
        password: hashedPassword,
        role,
    });
    res
        .status(201)
        .json({ message: `${role} created successfully`, user });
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
    user.resetPasswordExpire = new Date(Date.now() + 10 * 60 * 1000); // 10 mins
    await user.save();
    const frontendUrl = process.env.FRONTEND_URL || "http://localhost:3000";
    const resetUrl = `${frontendUrl}/reset-password/${resetToken}`;
    // ✅ Configure transporter
    const transporter = nodemailer_1.default.createTransport({
        service: "gmail",
        auth: {
            user: process.env.SMTP_EMAIL,
            pass: process.env.SMTP_PASS,
        },
    });
    // ✅ Send email
    await transporter.sendMail({
        from: `"Kitchen Pulses" <${process.env.SMTP_EMAIL}>`,
        to: email,
        subject: "🔒 Password Reset Request",
        html: `
      <div style="font-family: Arial, sans-serif; color: #333; padding: 20px;">
        <h2 style="color:#007bff;">Password Reset Request</h2>
        <p>Hello <strong>${user.name}</strong>,</p>
        <p>You requested to reset your password. Click the button below to continue:</p>
        <a href="${resetUrl}" 
           style="display:inline-block;background:#007bff;color:#fff;
                  padding:10px 20px;border-radius:6px;text-decoration:none;">
          Reset Password
        </a>
        <p style="margin-top:15px;">This link will expire in 10 minutes.</p>
        <hr style="border:none;border-top:1px solid #ddd;margin:20px 0;">
        <p>If you didn't request this, please ignore this email.</p>
        <p>Best regards,<br/>The Kitchen Pulses Team</p>
      </div>
    `,
    });
    res.json({ message: "Reset password link sent to your email" });
};
exports.forgotPassword = forgotPassword;
// 🔒 Reset Password (Old + New + Confirm)
const resetPassword = async (req, res) => {
    const { token } = req.params;
    const { oldPassword, newPassword, confirmPassword } = req.body;
    // 🔎 Find user by valid reset token
    const user = await userModel_1.default.findOne({
        resetPasswordToken: token,
        resetPasswordExpire: { $gt: Date.now() },
    });
    if (!user)
        return res.status(400).json({ message: "Invalid or expired reset token" });
    // 🧩 If user already knows their old password, verify it
    if (oldPassword) {
        const isMatch = await bcryptjs_1.default.compare(oldPassword, user.password);
        if (!isMatch)
            return res.status(401).json({ message: "Old password is incorrect" });
    }
    // ✅ Validate new password strength
    if (!isStrongPassword(newPassword)) {
        return res.status(400).json({
            message: "Password must be at least 8 characters long and include uppercase, lowercase, number, and special character.",
        });
    }
    // ✅ Confirm new password match
    if (newPassword !== confirmPassword) {
        return res.status(400).json({ message: "Passwords do not match" });
    }
    // 🔐 Hash and update new password
    const hashedPassword = await bcryptjs_1.default.hash(newPassword, 10);
    user.password = hashedPassword;
    // 🧹 Clear reset token
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();
    res.json({ message: "Password updated successfully" });
};
exports.resetPassword = resetPassword;
// 👁️ Admin - Get All Users (Managers + Staff)
const getAllUsers = async (req, res) => {
    try {
        // @ts-ignore - user info will be added by auth middleware
        const currentUser = req.user;
        if (!currentUser || currentUser.role !== "admin") {
            return res.status(403).json({ message: "Access denied. Admins only." });
        }
        // Fetch all managers and staff (exclude password)
        const users = await userModel_1.default.find({ role: { $in: ["manager", "staff"] } }, "-password").sort({ createdAt: -1 });
        res.json({
            message: "Managers and staff fetched successfully",
            count: users.length,
            users,
        });
    }
    catch (err) {
        res.status(500).json({ message: "Server error", error: String(err) });
    }
};
exports.getAllUsers = getAllUsers;
