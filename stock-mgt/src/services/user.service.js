import { AppError } from "@/lib/errors";
import bcrypt from "bcryptjs";
import {
  createUserRepo,
  getUserByEmailRepo,
  getUsersRepo,
} from "@/repositories/user.repo";

export async function getUsersService() {
  return await getUsersRepo();
}

export async function createUserService(data) {
  const user = await getUserByEmailRepo(data.email);

  if (user) {
    throw new AppError("Email already exists", 400, "email_exist");
  }
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(data.password, salt);
  return await createUserRepo({
    name: data.name,
    email: data.email,
    password: hashedPassword,
  });
}
