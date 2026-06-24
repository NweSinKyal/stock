import { AppError } from "@/lib/errors";
import bcrypt from "bcryptjs";
import {
  createUserRepo,
  existingUserRepo,
  getUsersRepo,
} from "@/repositories/user.repo";

export async function getUsersService() {
  return await getUsersRepo();
}

export async function createUserService(data) {
  const user = await existingUserRepo(data.email);

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(data.password, salt);

  if (user) {
    throw new AppError("Email already exists", 400, "email_exist");
  }
  return await createUserRepo({
    name: data.name,
    email: data.email,
    password: hashedPassword,
  });
}
