import { AppError } from "@/lib/errors";
import bcrypt from "bcryptjs";
import {
  createUserRepo,
  getUserByEmailRepo,
  getUsersRepo,
  softDeleteUser,
  getUserByIdRepo,
  updateUserRepo,
  findActiveUserByEmail,
  searchUsersRepo
} from "@/repositories/user.repo";

export async function getUsersService(searchQuery = "") {
  if (searchQuery && searchQuery.trim() !== "") {
    return await searchUsersRepo(searchQuery);
  }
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

// delete user
export async function deleteUserService(id) {
  const result = await softDeleteUser(id);
  return result;
}

export async function getUserByIdService(id) {
  try {
    if (!id) throw new Error("User ID is required");
   
    const user = await getUserByIdRepo(id);
    return user;
  } catch (error) {
    console.error("Error in getUserByIdService:", error);
    throw error;
  }
}
 
 // update user
 export async function updateUserService(id, data) {
  try {
    const { name, email, status } = data;
    if (!id) throw new Error("User ID is required");
    if (!name || !email) throw new Error("Name and Email are required fields");
 
    const existingUser = await getUserByIdRepo(id);
    if (!existingUser) {
      throw new Error("User not found");
    }
    const emailCheck = await findActiveUserByEmail(email,id);
    if(emailCheck.length > 0){
      throw new Error("Email already Exist!");
    }
 
    await updateUserRepo(id, { name, email, status });
    return { success: true, message: "User updated successfully" };
   
  } catch (error) {
    console.error("Error in updateUserService:", error);
    throw error;
  }
}