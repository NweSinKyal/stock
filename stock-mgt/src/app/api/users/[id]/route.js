
import { deleteUserService,updateUserService } from "@/services/user.service";
import { NextResponse } from "next/server"; 

export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const body = await request.json();

    if (!id) {
      return NextResponse.json({ error: "User ID is required" }, { status: 400 });
    }

    if (body.status !== undefined) {
      if (typeof body.status === "boolean") {
        body.status = body.status ? 1 : 0;
      } else {
        body.status = Number(body.status) === 1 ? 1 : 0;
      }
    }

    await updateUserService(id, body);
    return NextResponse.json(
      { success: true, message: "User updated successfully" }, 
      { status: 200 }
    );

  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}


export async function DELETE(request, { params }) {
  try {
    const { id } = await params;

    if (!id) {
      return NextResponse.json({ error: "User ID is required" }, { status: 400 });
    }

    await deleteUserService(id);

    return NextResponse.json(
      { message: "User deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}