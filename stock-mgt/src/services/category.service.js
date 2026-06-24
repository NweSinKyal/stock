import {
  getCategoryByIdRepo,
  getCategoryByNameRepo,
  createCategoryRepo,
  getAllCategoriesRepo,
} from "@/repositories/category.repo";

export async function getAllCategoriesService() {
  return await getAllCategoriesRepo();
}

export async function createCategoryService(data) {
  if (!data.name || data.name.trim() === "") {
    throw new Error("Category name is required");
  }

  const name = data.name.trim();
  const existingCategory = await getCategoryByNameRepo(name);
  if (existingCategory) {
    throw new Error("A category with this name already exists");
  }
  let parent_id = null;
  let minimum_threshold = 0;
  let remark = null;

  if (data.parentId) {
    parent_id = Number(data.parentId);

    const parentExists = await getCategoryByIdRepo(parent_id);
    if (!parentExists) {
      throw new Error("The selected parent category does not exist");
    }

    minimum_threshold = data.minimumThreshold
      ? Number(data.minimumThreshold)
      : 0;
    remark =
      data.remark && data.remark.trim() !== "" ? data.remark.trim() : null;
  }

  const result = await createCategoryRepo({
    name,
    parent_id,
    minimum_threshold,
    remark,
  });

  return {
    id: result.insertId,
    name,
    parentId: parent_id,
    minimumThreshold: minimum_threshold,
    remark,
  };
}
