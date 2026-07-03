import { ProductService } from "@/services/product.service";

export async function GET(request, { params }) {
  try {
    const productService = new ProductService(request);
    const productPayload = await productService.getSingleProductStockLedger(
      params.id,
    );

    return NextResponse.json({
      success: true,
      product: productPayload,
    });
  } catch (error) {
    console.error("Single Product Fetch Operation Failed:", error);

    if (error instanceof AppError) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: error.statusCode },
      );
    }

    return NextResponse.json(
      {
        success: false,
        message: "Internal system error pulling individual ledger records.",
      },
      { status: 500 },
    );
  }
}
