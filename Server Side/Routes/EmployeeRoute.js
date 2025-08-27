import express from 'express'
import con from "../utils/db.js";
import jwt from "jsonwebtoken";
import bcrypt from 'bcrypt'
import nodemailer from 'nodemailer'
import dotenv from 'dotenv'

const router = express.Router()

dotenv.config()

const JWT_SECRET = process.env.JWT_SECRET || 'jwt_secret_key'

// Simple in-memory OTP store: { [email]: { code: string, expiresAt: number } }
const emailToOtp = new Map();

// Configure transporter (use environment variables in production)
const smtpPort = Number(process.env.SMTP_PORT) || 587
const smtpSecureEnv = String(process.env.SMTP_SECURE || '').toLowerCase()
const smtpSecure = smtpSecureEnv === 'true' || smtpPort === 465
const smtpHost = process.env.SMTP_HOST || 'smtp.gmail.com'
const smtpUser = process.env.SMTP_USER || 'youremail@example.com'
const smtpFrom = process.env.SMTP_FROM || smtpUser

const smtpTransporter = nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: smtpSecure,
    auth: {
        user: smtpUser,
        pass: process.env.SMTP_PASS || 'your_app_password'
    }
});

try {
    smtpTransporter.verify().then(() => {
        console.log('[SMTP][Employee] transporter verified')
    }).catch(err => {
        console.log('[SMTP][Employee] verify failed:', err?.message)
    })
} catch(e) {
    console.log('[SMTP][Employee] setup error:', e?.message)
}

const sendOtpEmail = async (toEmail, code) => {
    const mailOptions = {
        from: smtpFrom,
        to: toEmail,
        subject: 'Your One-Time Passcode (OTP)',
        text: `Your OTP is ${code}. It expires in 5 minutes.`,
        html: `<p>Your OTP is <b>${code}</b>. It expires in <b>5 minutes</b>.</p>`
    }
    try {
        await smtpTransporter.sendMail(mailOptions)
    } catch (err) {
        console.log('[Employee] Failed to send OTP email. OTP:', code, 'Error:', err.message)
    }
}

router.post("/employee_login", (req, res) => {
    const sql = "SELECT * from employee Where email = ?";
    con.query(sql, [req.body.email], (err, result) => {
      if (err) return res.json({ loginStatus: false, Error: err.message || "Query error" });
      if (result.length > 0) {
        bcrypt.compare(req.body.password, result[0].password, async (err, response) => {
            if (err) return res.json({ loginStatus: false, Error: err.message || "Wrong Password" });
            if(response) {
                const loginEmail = req.body.email;
                const code = String(Math.floor(100000 + Math.random() * 900000));
                const expiresAt = Date.now() + 5 * 60 * 1000; // 5 minutes
                emailToOtp.set(loginEmail, { code, expiresAt });
                await sendOtpEmail(loginEmail, code);
                return res.json({ loginStatus: false, requireOtp: true, message: 'OTP sent to your email' });
            } else {
                return res.json({ loginStatus: false, Error: "wrong email or password" });
            }
        })

      } else {
          return res.json({ loginStatus: false, Error:"wrong email or password" });
      }
    });
  });

router.post('/verify_employee_otp', (req, res) => {
    const { email, otp } = req.body;
    if (!email || !otp) {
        return res.json({ loginStatus: false, Error: 'Email and OTP are required' })
    }
    const entry = emailToOtp.get(email);
    if (!entry) {
        return res.json({ loginStatus: false, Error: 'OTP not found or expired' })
    }
    if (Date.now() > entry.expiresAt) {
        emailToOtp.delete(email)
        return res.json({ loginStatus: false, Error: 'OTP expired' })
    }
    if (String(otp) !== String(entry.code)) {
        return res.json({ loginStatus: false, Error: 'Invalid OTP' })
    }
    // OTP valid - clear it and issue session cookie
    emailToOtp.delete(email)

    const sql = "SELECT * from employee Where email = ?";
    con.query(sql, [email], (err, result) => {
        if (err || result.length === 0) {
            return res.json({ loginStatus: false, Error: 'User not found' })
        }
        const employee = result[0]
        const token = jwt.sign(
            { role: "employee", email: employee.email, id: employee.id },
            JWT_SECRET,
            { expiresIn: "1d" }
        );
        res.cookie('token', token)
        return res.json({ loginStatus: true, id: employee.id })
    })
})

  router.get('/detail/:id', (req, res) => {
    const id = req.params.id;
    const sql = "SELECT * FROM employee where id = ?"
    con.query(sql, [id], (err, result) => {
        if(err) return res.json({Status: false, Error: err.message || "Query Error"});
        return res.json(result)
    })
  })

  router.get('/logout', (req, res) => {
    res.clearCookie('token')
    return res.json({Status: true})
  })

  export {router as EmployeeRouter}