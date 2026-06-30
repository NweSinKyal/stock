import { stockRepository } from "@/repositories/stock.repo";

export const stockService = {
  async getYears() {
    return await stockRepository.getStockYear();
  },

  async getMonths(year) {
    if (!year) throw new Error("Year parameter is required");
    return await stockRepository.getMonthByYear(year);
  },

  async getMonthlyStockTable(monthId) {
    const monthData = await stockRepository.getMonthDataById(monthId);
    if (!monthData) throw new Error("Data Not Found");

    const { year: targetYear, month: targetMonth } = monthData;

    const today = new Date();
    const currentYear = today.getFullYear();
    const currentMonth = today.getMonth() + 1;

    const prevMonth = currentMonth === 1 ? 12 : currentMonth - 1;
    const prevYear = currentMonth === 1 ? currentYear - 1 : currentYear;

    const isCurrentMonth =
      targetYear === currentYear && targetMonth === currentMonth;
    const isPreviousMonth =
      targetYear === prevYear && targetMonth === prevMonth;

    const categories = await stockRepository.getCategory();
    const purchases = await stockRepository.getPurchases(
      targetYear,
      targetMonth,
    );
    const weeklychecks = await stockRepository.getWeeklyUse(monthId);
    const currentMonthlyData =
      await stockRepository.getMonthlyStockRecords(monthId);
    const parentMap = {};
    const productTracker = {};

    categories.forEach((row) => {
      if (!parentMap[row.parent_id]) {
        parentMap[row.parent_id] = {
          id: row.parent_id,
          name: row.parent_category,
          products: [],
        };
      }

      const newProduct = {
        id: row.sub_category_id,
        itemDescription: row.sub_category,
        price: 0,
        openingQty: 0,
        p1: 0,
        p2: 0,
        p3: 0,
        totalP: 0,
        w1: 0,
        w2: 0,
        w3: 0,
        w4: 0,
        w5: 0,
        totalU: 0,
        closing: 0,
        purchaseCount: 0,
      };

      parentMap[row.parent_id].products.push(newProduct);
      productTracker[row.sub_category_id] = newProduct;
    });

    purchases.forEach((purchase) => {
      const product = productTracker[purchase.category_id];
      if (product) {
        product.purchaseCount += 1;
        const qty = parseFloat(purchase.quantity) || 0;

        if (product.purchaseCount === 1) {
          product.p1 = qty;
        } else if (product.purchaseCount === 2) {
          product.p2 = qty;
        } else if (product.purchaseCount === 3) {
          product.p3 = qty;
        }

        product.price += parseFloat(purchase.purchase_price) || 0;
        product.totalP += qty;
      }
    });

    weeklychecks.forEach((check) => {
      const product = productTracker[check.sub_category_id];

      if (product) {
        product.w1 = parseInt(check.used_qty_1st_week, 10) || 0;
        product.w2 = parseInt(check.used_qty_2nd_week, 10) || 0;
        product.w3 = parseInt(check.used_qty_3rd_week, 10) || 0;
        product.w4 = parseInt(check.used_qty_4th_week, 10) || 0;
        product.w5 = parseInt(check.used_qty_5th_week, 10) || 0;
        product.totalU =
          product.w1 + product.w2 + product.w3 + product.w4 + product.w5;
      }
    });

    const monthlyOverrideMap = {};
    currentMonthlyData.forEach((row) => {
      monthlyOverrideMap[row.sub_category_id] = row;
    });

    for (const product of Object.values(productTracker)) {
      const override = monthlyOverrideMap[product.id];

      if (override && override.opening_qty > 0) {
        product.openingQty = override.opening_qty;
      } else {
        product.openingQty = await stockRepository.getClosingQty(
          prevYear,
          prevMonth,
          product.id,
        );
      }

      product.closing = product.openingQty + product.totalP - product.totalU;
    }

    Object.values(productTracker).forEach((product) => {
      delete product.purchaseCount;
    });

    return {
      targetYear,
      targetMonth,
      tableData: Object.values(parentMap),
      permissions: {
        canAdd: isCurrentMonth,
        canDelete: isCurrentMonth,
        canEdit: isCurrentMonth || isPreviousMonth,
      },
    };
  },
};
