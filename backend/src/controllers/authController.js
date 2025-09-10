const prisma = require('../prisma'); 
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { z } = require('zod');
const { v4: uuidv4 } = require('uuid');

const JWT_SECRET = process.env.JWT_SECRET || 'supersecretkey';


const signupSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email format"),
  password: z.string()
    .min(8)
    .regex(/[a-z]/, "Must contain lowercase")
    .regex(/[A-Z]/, "Must contain uppercase")
    .regex(/[0-9]/, "Must contain number")
    .regex(/[\W_]/, "Must contain special character"),
  confirmPass: z.string().min(1)
}).refine(data => data.password === data.confirmPass, {
  message: "Passwords don't match",
  path: ["confirmPass"]
});

const loginSchema = z.object({
  email: z.string().email("Invalid email format"),
  password: z.string().min(8)
});

const signup = async (req, res) => {
  try {
    const validatedData = signupSchema.parse(req.body);
    const { name, email, password } = validatedData;

   // if (!isEmailValid(email)) return res.status(400).json({ error: 'Invalid email' });

    const hashedPassword = await bcrypt.hash(password, 10);
    //const verificationToken = uuidv4();
    //const tokenExpiry = new Date(Date.now() + 60 * 60 * 1000);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        verification_token: null,
        token_expiry: null,
        is_verified:true,
      }
    });

    // await sendVerificationEmail(email, verificationToken);

    res.status(201).json({
      message: "User registered successfully.",
      user
    });
  } catch (err) {
    if (err instanceof z.ZodError) return res.status(400).json({ errors: err.issues });
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
};

const login = async (req, res) => {
  try {
    const validatedData = loginSchema.parse(req.body);
    const { email, password } = validatedData;

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(400).json({ error: 'Invalid credentials' });
    if (!user.is_verified) return res.status(400).json({ error: 'Email not verified' });

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) return res.status(400).json({ error: 'Invalid credentials' });

    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '7d' });

    res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
  } catch (err) {
    if (err instanceof z.ZodError) return res.status(400).json({ errors: err.issues });
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = { signup, login };
