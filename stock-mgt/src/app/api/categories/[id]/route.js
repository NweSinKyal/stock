import { NextResponse } from "next/server";
import {
  updateCategoryService,
  deleteCategoryService,
} from "@/services/category.service";

export async function PUT(request, { params }) {
  try {
    const { id } = await params;

    const body = await request.json();

    if (!body.name || body.name.trim() === "") {
      return NextResponse.json(
        { error: "Category name is required" },
        { status: 400 },
      );
    }

    const updatedCategory = await updateCategoryService(id, body);

    return NextResponse.json({
      success: true,
      message: "Category updated successfully",
      data: updatedCategory,
    });
  } catch (error) {
    console.error("Error in PUT /api/categories/[id]:", error);

    let statusCode = 500;
    let errorMessage = error.message || "Failed to update category";

    if (error.message.includes("not found")) {
      statusCode = 404;
    } else if (error.message.includes("already exists")) {
      statusCode = 409; // Conflict
    } else if (error.message.includes("required")) {
      statusCode = 400;
    }

    return NextResponse.json({ error: errorMessage }, { status: statusCode });
  }
}

export async function DELETE(request, { params }) {
  try {
    const { id } = await params;
    console.log("DELETE /api/categories/[id] - ID:", id); // Debug log

    const result = await deleteCategoryService(id);

    return NextResponse.json({
      success: true,
      message: result.message || "Category deleted successfully",
    });
  } catch (error) {
    console.error("Error in DELETE /api/categories/[id]:", error);

    let statusCode = 500;
    let errorMessage = error.message || "Failed to delete category";

    if (error.message.includes("not found")) {
      statusCode = 404;
    } else if (
      error.message.includes("Cannot delete category with subcategories")
    ) {
      statusCode = 400;
    }

    return NextResponse.json({ error: errorMessage }, { status: statusCode });
  }
}
