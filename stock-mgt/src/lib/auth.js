import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";

export async function getSessionCookies() {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get("user_session");

    if (!sessionCookie || !sessionCookie.value) {
      return null;
    }

    const secret = new TextEncoder().encode(JWT_SECRET);

    const { payload } = jwt.verify(sessionCookie.value, secret);

    return payload;
  } catch (error) {
    console.error("Error parsing session cookie:", error);
    return null;
  }
}
