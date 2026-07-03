import { AppError } from "@/lib/errors";
import {
  getAvailableStockRepo,
  getWeeklyStockCheckRepo,
  updateClosingQty,
  upsertWeeklyStockCheckRepo,
} from "@/repositories/stockcheck.repo";
import { isMonthEditable } from "@/lib/stock-utils";
import { executeQuery } from "@/lib/db";

//weeklystockcheck
export async function getWeeklyStockCheckService(monthId) {
  const monthInfo = await executeQuery(
    "SELECT month, year FROM month WHERE id = ?",
    [monthId],
  );
  if (monthInfo.length === 0) throw new Error("Invalid Month ID");

  const { month: targetMonth, year: targetYear } = monthInfo[0];
  const now = new Date();

  const isEditable = isMonthEditable(
    now.getFullYear(),
    now.getMonth() + 1,
    targetYear,
    targetMonth,
  );

  const flatData = await getWeeklyStockCheckRepo(monthId);
  const map = {};
  const roots = [];

  flatData.forEach((category) => {
    map[category.id] = { ...category, children: [] };
  });

  flatData.forEach((category) => {
    if (category.parent_id && map[category.parent_id]) {
      map[category.parent_id].children.push(map[category.id]);
    } else {
      roots.push(map[category.id]);
    }
  });

  return {
    isEditable,
    month: targetMonth,
    year: targetYear,
    data: roots,
  };
}

export async function upsertWeeklyStockCheckService(data) {
  const monthInfo = await executeQuery(
    "SELECT month,year FROM month WHERE id = ?",
    [data.month_id],
  );
  if (monthInfo.length === 0) throw new Error("Invalid Month ID");

  const { month: targetMonth, year: targetYear } = monthInfo[0];
  const now = new Date();
  if (
    !isMonthEditable(
      now.getFullYear(),
      now.getMonth() + 1,
      targetYear,
      targetMonth,
    )
  ) {
    throw new Error("This month's data is read-only!");
  }

  const sanitizedData = {
    ...data,
    used_qty_1st_week: Number(data.used_qty_1st_week ?? 0),
    used_qty_2nd_week: Number(data.used_qty_2nd_week ?? 0),
    used_qty_3rd_week: Number(data.used_qty_3rd_week ?? 0),
    used_qty_4th_week: Number(data.used_qty_4th_week ?? 0),
    used_qty_5th_week: Number(data.used_qty_5th_week ?? 0),

    checked_week_1: !!data.checkedWeek1,
    checked_week_2: !!data.checkedWeek2,
    checked_week_3: !!data.checkedWeek3,
    checked_week_4: !!data.checkedWeek4,
    checked_week_5: !!data.checkedWeek5,
  };

  const totalUsed =
    sanitizedData.used_qty_1st_week +
    sanitizedData.used_qty_2nd_week +
    sanitizedData.used_qty_3rd_week +
    sanitizedData.used_qty_4th_week +
    sanitizedData.used_qty_5th_week;

  const summary = await getAvailableStockRepo(data.month_id, data.category_id);
  const availableStock =
    Number(summary.opening_qty) + Number(summary.total_purchased);
  const closingQty = availableStock - totalUsed;

  if (totalUsed > availableStock) {
    throw new AppError(
      `Insufficient Stock! Available Stock: ${availableStock}`,
    );
  }

  const result = await upsertWeeklyStockCheckRepo(sanitizedData);

  await updateClosingQty(summary.monthly_stock_id, closingQty);

  const nextMonthInfo = await executeQuery(
    `SELECT id FROM month 
     WHERE (year > ? OR (year = ? AND month > ?)) 
     ORDER BY year ASC, month ASC LIMIT 1`,
    [targetYear, targetYear, targetMonth],
  );
  var forSAME = 0;
  if (nextMonthInfo.length > 0) {
    const nextMonthId = nextMonthInfo[0].id;

    const nextMonthStock = await executeQuery(
      "SELECT id,closing_qty,opening_qty FROM monthly_stock_data WHERE month_id = ? AND category_id = ?",
      [nextMonthId, data.category_id],
    );
    if (nextMonthStock.length > 0) {
      const differ =
        nextMonthStock[0].opening_qty - nextMonthStock[0].closing_qty;
      forSAME = closingQty - differ;
      await executeQuery(
        "UPDATE monthly_stock_data SET opening_qty = ? , closing_qty=? WHERE month_id = ? and category_id=?",
        [closingQty, forSAME, nextMonthId, data.category_id],
      );
    }
  }
  if (forSAME < 0) {
    return {
      success: true,
      warning: "Negative stock detected in next month!",
      result: result,
    };
  }
  return result;
}
