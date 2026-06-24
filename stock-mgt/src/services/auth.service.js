import {
  getUserByEmailRepo,
  // updateLastLoginRepo,
} from "@/repositories/user.repo";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { AppError } from "@/lib/errors";

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  throw new Error("JWT secret is missing");
}
if (!JWT_SECRET && process.env.NODE_ENV === "production") {
  throw new Error("JWT Secret is Missing in production environment");
}
export async function login(data) {
  const user = await getUserByEmailRepo(data.email);
  if (!user) {
    throw new AppError(
      "This selected Email Address doesn't exist.",
      401,
      "email",
    );
  }

  const isValidPassword = await bcrypt.compare(data.password, user.password);

  if (!isValidPassword) {
    throw new AppError("Invalid password. Please try again.", 401, "password");
  }

  // await updateLastLoginRepo(user.email);
  const token = jwt.sign(
    {
      userId: user.id,
      email: user.email,
      name: user.name,
    },
    JWT_SECRET,
    { expiresIn: "8h" },
  );

  return {
    token,
    user: { id: user.id, email: user.email, name: user.name },
    message: "Login Successful",
  };
}
