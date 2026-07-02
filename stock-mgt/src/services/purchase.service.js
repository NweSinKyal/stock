import * as purchaseRepo from "./purchase.repo";

export async function getAllPurchases() {
  const purchases = await purchaseRepo.findAllActive();
  return purchases.map((p) => ({
    id: String(p.id),
    monthly_stock_id: p.monthly_stock_id ? String(p.monthly_stock_id) : null,
    category_id: Number(p.category_id),
    categoryName: p.categoryName,
    purchase_date: p.purchase_date instanceof Date 
      ? p.purchase_date.toISOString().split('T')[0] 
      : String(p.purchase_date),
    quantity: Number(p.quantity),
    purchase_price: Number(p.purchase_price),
    discount_price: Number(p.discount_price),
    quantity_per_unit: Number(p.quantity_per_unit),
    unit_price: Number(p.unit_price),
    discount_amount: Number(p.discount_amount),
  }));
}

export async function getAllCategories() {
  const categories = await purchaseRepo.findCategories();
  return categories.map(c => ({
    id: Number(c.id),
    name: c.name,
    parent_id: c.parent_id ? Number(c.parent_id) : null
  }));
}