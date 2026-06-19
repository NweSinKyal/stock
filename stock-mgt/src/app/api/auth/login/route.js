import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { findUserByEmail } from "@/repositories/user.repo";

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";

export async function POST(request) {
  try {
    const body = await request.json();
    const { email, password } = body;

    // Validate input
    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 },
      );
    }

    // Find user from database
    const user = await findUserByEmail(email);

    // If user doesn't exist - return 404
    if (!user) {
      return NextResponse.json(
        { error: "The selected Email Address doesn't exist." },
        { status: 404 },
      );
    }

    // Verify password
    const passwordMatch = await bcrypt.compare(password, user.password);

    // If password is incorrect - return 401
    if (!passwordMatch) {
      return NextResponse.json(
        { error: "Invalid password. Please try again." },
        { status: 401 },
      );
    }

    // Create JWT token with 7 days expiration
    const token = jwt.sign(
      {
        userId: user.id,
        email: user.email,
        name: user.name,
      },
      JWT_SECRET,
      { expiresIn: "7d" },
    );

    // Set cookie with 7 days expiration
    const cookieStore = await cookies();
    cookieStore.set("auth-token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: "/",
    });

    return NextResponse.json(
      {
        success: true,
        message: "Login successful",
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
        },
      },
      { status: 200 },
    );
  } catch (error) {
    return NextResponse.json(
      { error: "Internal server error. Please try again later." },
      { status: 500 },
    );
  }
}
