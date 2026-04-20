import { loginSchema, registerSchema } from "../schemas/authSchemas.js"
import { env } from "../config/env.js"
import { User } from "../models/User.js"

function publicUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  }
}

function startSession(req, userId) {
  return new Promise((resolve, reject) => {
    req.session.regenerate((error) => {
      if (error) {
        reject(error)
        return
      }

      req.session.userId = userId
      resolve()
    })
  })
}

export async function register(req, res) {
  const { name, email, password } = registerSchema.parse(req.body)

  const existingUser = await User.findOne({ email: email.toLowerCase() })

  if (existingUser) {
    return res.status(409).json({
      message: "An account with this email already exists.",
    })
  }

  const passwordHash = await User.hashPassword(password)
  const user = await User.create({
    name,
    email: email.toLowerCase(),
    passwordHash,
  })

  await startSession(req, user._id.toString())

  res.status(201).json({
    message: "Registration successful.",
    user: publicUser(user),
  })
}

export async function login(req, res) {
  const { email, password } = loginSchema.parse(req.body)
  const user = await User.findOne({ email: email.toLowerCase() })

  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({
      message: "Invalid email or password.",
    })
  }

  await startSession(req, user._id.toString())

  res.json({
    message: "Login successful.",
    user: publicUser(user),
  })
}

export async function getCurrentUser(req, res) {
  if (!req.session?.userId) {
    return res.status(401).json({
      message: "Authentication required.",
    })
  }

  const user = await User.findById(req.session.userId)

  if (!user) {
    req.session.destroy(() => {})
    return res.status(401).json({
      message: "Session is no longer valid.",
    })
  }

  res.json({
    user: publicUser(user),
  })
}

export function logout(req, res, next) {
  req.session.destroy((error) => {
    if (error) {
      return next(error)
    }

    res.clearCookie(env.SESSION_NAME)
    res.status(204).send()
  })
}
