import {
  getCategoryByIdRepo,
  getCategoryByNameRepo,
  createCategoryRepo,
  getAllCategoriesRepo,
  updateCategoryRepo,
  deleteCategoryRepo,
  getSubcategoriesRepo,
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
export async function updateCategoryService(id, data) {
  const existingCategory = await getCategoryByIdRepo(id);
  if (!existingCategory) {
    throw new Error("Category not found");
  }
  if (!data.name || data.name.trim() === "") {
    throw new Error("Category name is required");
  }

  const name = data.name.trim();

  const duplicateCategory = await getCategoryByNameRepo(name);
  if (duplicateCategory && duplicateCategory.id !== parseInt(id)) {
    throw new Error("A category with this name already exists");
  }

  const updateData = {
    name,
    minimum_threshold:
      data.minimumThreshold !== undefined ? Number(data.minimumThreshold) : 0,
    remark:
      data.remark && data.remark.trim() !== "" ? data.remark.trim() : null,
  };

  await updateCategoryRepo(id, updateData);

  return {
    id: parseInt(id),
    name,
    minimumThreshold: updateData.minimum_threshold,
    remark: updateData.remark,
  };
}

export async function deleteCategoryService(id) {
  try {
    const existingCategory = await getCategoryByIdRepo(id);
    if (!existingCategory) {
      throw new Error("Category not found");
    }

    const subcategories = await getSubcategoriesRepo(id);

    if (subcategories && subcategories.length > 0) {
      const subcategoryNames = subcategories.map((c) => c.name).join(", ");
      throw new Error(
        `Cannot delete category "${existingCategory.name}" because it has ${subcategories.length} subcategory(ies): ${subcategoryNames}. Cannot delete category: stock quantity still exists.`,
      );
    }
     await deleteCategoryRepo(id);

    return {
      success: true,
      message: "Category deleted successfully",
    };
  } catch (error) {
    throw error;
  }
}
