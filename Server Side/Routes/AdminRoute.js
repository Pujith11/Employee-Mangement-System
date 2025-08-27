import express from "express";
import con from "../utils/db.js";
import jwt from "jsonwebtoken";
import bcrypt from 'bcrypt'
import multer from "multer";
import path from "path";
import nodemailer from 'nodemailer'
import dotenv from 'dotenv'

dotenv.config()

const router = express.Router();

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

// Masked debug (one-time at startup)
try {
    console.log('[SMTP]', {
        host: smtpHost,
        port: smtpPort,
        secure: smtpSecure,
        userEndsWithGmail: smtpUser?.endsWith('@gmail.com') === true,
        fromMatchesUser: smtpFrom === smtpUser
    })
    smtpTransporter.verify().then(() => {
        console.log('[SMTP] transporter verified')
    }).catch(err => {
        console.log('[SMTP] verify failed:', err?.message)
    })
} catch(e) {
    console.log('[SMTP] setup error:', e?.message)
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
        console.log('Failed to send OTP email. OTP:', code, 'Error:', err.message)
    }
}

const sendGenericEmail = async ({ to, subject, html, text }) => {
    const mailOptions = {
        from: smtpFrom,
        to,
        subject,
        text: text || '',
        html: html || ''
    }
    return smtpTransporter.sendMail(mailOptions)
}

router.post("/adminlogin", (req, res) => {
  const sql = "SELECT * from admin Where email = ?";
  con.query(sql, [req.body.email], (err, result) => {
    if (err) return res.json({ loginStatus: false, Error: "Query error" });
    if (result.length === 0) {
      return res.json({ loginStatus: false, Error: "wrong email or password" });
    }

    const admin = result[0];
    const providedPassword = req.body.password;
    const storedPassword = admin.password || "";

    const beginOtpFlow = async () => {
      const code = String(Math.floor(100000 + Math.random() * 900000));
      const expiresAt = Date.now() + 5 * 60 * 1000; // 5 minutes
      emailToOtp.set(admin.email, { code, expiresAt });
      await sendOtpEmail(admin.email, code);
      return res.json({ loginStatus: false, requireOtp: true, message: 'OTP sent to your email' });
    };

    // If stored password looks like a bcrypt hash, use bcrypt compare
    if (storedPassword.startsWith("$2a$") || storedPassword.startsWith("$2b$") || storedPassword.startsWith("$2y$")) {
      bcrypt.compare(providedPassword, storedPassword, async (cmpErr, ok) => {
        if (cmpErr || !ok) return res.json({ loginStatus: false, Error: "wrong email or password" });
        await beginOtpFlow();
      });
      return;
    }

    // Legacy plaintext support
    if (storedPassword === providedPassword) {
      // Optionally migrate to bcrypt async (non-blocking for OTP flow)
      bcrypt.hash(providedPassword, 10, (hashErr, hash) => {
        if (!hashErr) {
          const upSql = "UPDATE admin SET password = ? WHERE id = ?";
          con.query(upSql, [hash, admin.id], () => {});
        }
      });
      // Start OTP flow
      return beginOtpFlow();
    } else {
      return res.json({ loginStatus: false, Error: "wrong email or password" });
    }
  });
});

router.post('/verify_admin_otp', (req, res) => {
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

    const sql = "SELECT * from admin Where email = ?";
    con.query(sql, [email], (err, result) => {
        if (err || result.length === 0) {
            return res.json({ loginStatus: false, Error: 'User not found' })
        }
        const admin = result[0]
        const token = jwt.sign(
            { role: "admin", email: admin.email, id: admin.id },
            JWT_SECRET,
            { expiresIn: "1d" }
        );
        res.cookie('token', token)
        return res.json({ loginStatus: true, adminData: admin })
    })
})

// Broadcast email to all employees
router.post('/broadcast_email', (req, res) => {
    const { subject, bodyHtml, bodyText } = req.body || {}
    if (!subject || (!bodyHtml && !bodyText)) {
        return res.json({ Status: false, Error: 'Subject and body are required' })
    }
    const sql = 'SELECT email FROM employee WHERE email IS NOT NULL AND email <> ""'
    con.query(sql, async (err, result) => {
        if (err) return res.json({ Status: false, Error: err.message || 'Query error' })
        const emails = result.map(r => r.email).filter(Boolean)
        if (emails.length === 0) return res.json({ Status: false, Error: 'No employee emails found' })
        try {
            // Batch send one-by-one; could optimize with BCC if desired
            let sent = 0, failed = 0
            for (const to of emails) {
                try {
                    await sendGenericEmail({ to, subject, html: bodyHtml, text: bodyText })
                    sent++
                } catch(e) {
                    failed++
                }
            }
            return res.json({ Status: true, Sent: sent, Failed: failed, Total: emails.length })
        } catch(e) {
            return res.json({ Status: false, Error: e.message || 'Failed to send emails' })
        }
    })
})

// Add admin profile update route
router.put('/update_admin_profile', (req, res) => {
    const { email, password, previousEmail } = req.body;
    
    const whereEmail = previousEmail || email;
    if (!email || !whereEmail) {
        return res.json({Status: false, Error: "Email is required"})
    }
    
    let sql, values;
    
    if (password) {
        // Update with password change
        bcrypt.hash(password, 10, (err, hash) => {
            if(err) return res.json({Status: false, Error: "Password hashing error"})
            
            sql = "UPDATE admin SET email = ?, password = ? WHERE email = ?";
            values = [email, hash, whereEmail];
            
            con.query(sql, values, (err, result) => {
                if(err) return res.json({Status: false, Error: err.message || "Database Error"})
                return res.json({Status: true, Result: result})
            })
        })
    } else {
        // Update without password change - only email can be updated
        sql = "UPDATE admin SET email = ? WHERE email = ?";
        values = [email, whereEmail];
        
        con.query(sql, values, (err, result) => {
            if(err) return res.json({Status: false, Error: err.message || "Database Error"})
            return res.json({Status: true, Result: result})
        })
    }
});

router.get('/category', (req, res) => {
    const sql = "SELECT * FROM category";
    con.query(sql, (err, result) => {
        if(err) return res.json({Status: false, Error: "Query Error"})
        return res.json({Status: true, Result: result})
    })
})

router.post('/add_category', (req, res) => {
    const sql = "INSERT INTO category (`name`) VALUES (?)"
    con.query(sql, [req.body.category], (err, result) => {
        if(err) return res.json({Status: false, Error: err.message || "Query Error"})
        return res.json({Status: true})
    })
})

// image upload 
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'Public/Images')
    },
    filename: (req, file, cb) => {
        cb(null, file.fieldname + "_" + Date.now() + path.extname(file.originalname))
    }
})
const upload = multer({
    storage: storage
})
// end imag eupload 

router.post('/add_employee',upload.single('image'), (req, res) => {
    // Check if required fields are present
    if (!req.body.name || !req.body.email || !req.body.password || !req.body.address || !req.body.salary || !req.body.category_id) {
        return res.json({Status: false, Error: "All fields are required"})
    }
    
    // Check if image was uploaded
    if (!req.file) {
        return res.json({Status: false, Error: "Please select an image"})
    }

    const sql = `INSERT INTO employee 
    (name,email,password, address, salary,image, category_id) 
    VALUES (?)`;
    bcrypt.hash(req.body.password, 10, (err, hash) => {
        if(err) return res.json({Status: false, Error: "Password hashing error"})
        const values = [
            req.body.name,
            req.body.email,
            hash,
            req.body.address,
            req.body.salary, 
            req.file.filename,
            req.body.category_id
        ]
        con.query(sql, [values], (err, result) => {
            if(err) return res.json({Status: false, Error: err.message || "Database Error"})
            return res.json({Status: true})
        })
    })
})

router.get('/employee', (req, res) => {
    const sql = "SELECT * FROM employee";
    con.query(sql, (err, result) => {
        if(err) return res.json({Status: false, Error: err.message || "Query Error"})
        return res.json({Status: true, Result: result})
    })
})

router.get('/employee/:id', (req, res) => {
    const id = req.params.id;
    const sql = "SELECT * FROM employee WHERE id = ?";
    con.query(sql,[id], (err, result) => {
        if(err) return res.json({Status: false, Error: err.message || "Query Error"})
        return res.json({Status: true, Result: result})
    })
})

router.put('/edit_employee/:id', (req, res) => {
    const id = req.params.id;
    
    // Check if password is being updated
    if (req.body.password) {
        // Hash the new password
        bcrypt.hash(req.body.password, 10, (err, hash) => {
            if(err) return res.json({Status: false, Error: "Password hashing error"})
            
            const sql = `UPDATE employee 
                set name = ?, email = ?, password = ?, salary = ?, address = ?, category_id = ? 
                Where id = ?`
            const values = [
                req.body.name,
                req.body.email,
                hash,
                req.body.salary,
                req.body.address,
                req.body.category_id
            ]
            con.query(sql,[...values, id], (err, result) => {
                if(err) return res.json({Status: false, Error: err.message || "Database Error"})
                return res.json({Status: true, Result: result})
            })
        })
    } else {
        // Update without password change
        const sql = `UPDATE employee 
            set name = ?, email = ?, salary = ?, address = ?, category_id = ? 
            Where id = ?`
        const values = [
            req.body.name,
            req.body.email,
            req.body.salary,
            req.body.address,
            req.body.category_id
        ]
        con.query(sql,[...values, id], (err, result) => {
            if(err) return res.json({Status: false, Error: err.message || "Database Error"})
            return res.json({Status: true, Result: result})
        })
    }
})

router.delete('/delete_employee/:id', (req, res) => {
    const id = req.params.id;
    const sql = "delete from employee where id = ?"
    con.query(sql,[id], (err, result) => {
        if(err) return res.json({Status: false, Error: err.message || "Query Error"})
        return res.json({Status: true, Result: result})
    })
})

router.get('/admin_count', (req, res) => {
    const sql = "select count(id) as admin from admin";
    con.query(sql, (err, result) => {
        if(err) return res.json({Status: false, Error: err.message || "Query Error"})
        return res.json({Status: true, Result: result})
    })
})

router.get('/employee_count', (req, res) => {
    const sql = "select count(id) as employee from employee";
    con.query(sql, (err, result) => {
        if(err) return res.json({Status: false, Error: err.message || "Query Error"})
        return res.json({Status: true, Result: result})
        })
})

router.get('/salary_count', (req, res) => {
    const sql = "select sum(salary) as salaryOFEmp from employee";
    con.query(sql, (err, result) => {
        if(err) return res.json({Status: false, Error: err.message || "Query Error"})
        return res.json({Status: true, Result: result})
    })
})

router.get('/admin_records', (req, res) => {
    const sql = "select * from admin"
    con.query(sql, (err, result) => {
        if(err) return res.json({Status: false, Error: err.message || "Query Error"})
        return res.json({Status: true, Result: result})
    })
})

router.get('/logout', (req, res) => {
    res.clearCookie('token')
    return res.json({Status: true})
})

export { router as adminRouter };
