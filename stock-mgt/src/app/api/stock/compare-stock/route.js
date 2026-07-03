import { NextResponse } from "next/server";
import { executeQuery } from "@/lib/db"; // 

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const startYear = searchParams.get("startYear");
  const startMonth = searchParams.get("startMonth");
  const endYear = searchParams.get("endYear");
  const endMonth = searchParams.get("endMonth");

  if (!startYear || !startMonth || !endYear || !endMonth) {
    return NextResponse.json(
      { error: "Missing required parameters" },
      { status: 400 },
    );
  }

  try {
    const query = `
      SELECT
    m.id AS monthly_stock_id,
    mo.year,
    mo.month AS month_num,
    p_c.name AS category_name,        
    c.name AS item_description,    
    IFNULL(w.used_qty_1st_week, 0) AS used_qty_1st_week,
    IFNULL(w.used_qty_2nd_week, 0) AS used_qty_2nd_week,
    IFNULL(w.used_qty_3rd_week, 0) AS used_qty_3rd_week,
    IFNULL(w.used_qty_4th_week, 0) AS used_qty_4th_week,
    IFNULL(w.used_qty_5th_week, 0) AS used_qty_5th_week,
    IFNULL(SUM(p.quantity), 0) AS total_purchase_qty,
    IFNULL(MAX(p.unit_price), 0) AS unit_price
FROM monthly_stock_data m
JOIN month mo ON m.month_id = mo.id
JOIN category c ON m.category_id = c.id
LEFT JOIN category p_c ON c.parent_id = p_c.id 
LEFT JOIN weekly_stock_check w ON m.month_id = w.month_id AND m.category_id = w.category_id
LEFT JOIN purchases p ON m.id = p.monthly_stock_id AND c.id = p.category_id
WHERE
    STR_TO_DATE(CONCAT(mo.year, '-', mo.month, '-01'), '%Y-%m-%d')
    BETWEEN STR_TO_DATE(CONCAT(?, '-', ?, '-01'), '%Y-%m-%d')
        AND STR_TO_DATE(CONCAT(?, '-', ?, '-01'), '%Y-%m-%d')
GROUP BY m.id, mo.year, mo.month, c.id, p_c.name 
ORDER BY mo.year ASC, mo.month ASC, p_c.name ASC, c.name ASC;
    `;

    // ✅ Execute query using executeQuery
    const rows = await executeQuery(query, [
      startYear,
      startMonth,
      endYear,
      endMonth,
    ]);

    const MONTH_NAMES = [
      "",
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ];
    const selectedMonths = [];
    let current = new Date(parseInt(startYear), parseInt(startMonth) - 1, 1);
    const end = new Date(parseInt(endYear), parseInt(endMonth) - 1, 1);

    while (current <= end) {
      const mNum = String(current.getMonth() + 1).padStart(2, "0");
      selectedMonths.push({
        monthName: MONTH_NAMES[current.getMonth() + 1],
        year: String(current.getFullYear()),
        monthNumber: mNum,
      });
      current.setMonth(current.getMonth() + 1);
    }

    // 2. Build unique array of items with temporary keyed lookup maps
    const itemMap = new Map();
    const allCategories = new Set();

    rows.forEach((row) => {
      const category = row.category_name || "Uncategorized";
      const itemDesc = row.item_description || "No Description";
      allCategories.add(category);

      // Create unique compound key for item mapping
      const key = `${category}____${itemDesc}`;

      if (!itemMap.has(key)) {
        itemMap.set(key, {
          parentCategory: category, // Matches what frontend expects
          itemDescription: itemDesc,
          rawMonths: {}, // Temporary map to align months by YYYY-MM
        });
      }

      const totalUsed =
        Number(row.used_qty_1st_week || 0) +
        Number(row.used_qty_2nd_week || 0) +
        Number(row.used_qty_3rd_week || 0) +
        Number(row.used_qty_4th_week || 0) +
        Number(row.used_qty_5th_week || 0);

      const mNumKey = String(row.month_num).padStart(2, "0");
      itemMap.get(key).rawMonths[`${row.year}-${mNumKey}`] = {
        totalUsed: totalUsed,
        totalPurchase: Number(row.total_purchase_qty || 0),
        price: Number(row.unit_price || 0),
      };
    });

    // 3. Flatten and perfectly align every item's array with the target range timeline
    const comparisonData = Array.from(itemMap.values()).map((item) => {
      const alignedMonths = selectedMonths.map((m) => {
        const lookupKey = `${m.year}-${m.monthNumber}`;
        return (
          item.rawMonths[lookupKey] || {
            totalUsed: 0,
            totalPurchase: 0,
            price: 0,
          }
        );
      });

      return {
        parentCategory: item.parentCategory,
        itemDescription: item.itemDescription,
        months: alignedMonths,
      };
    });

    // 4. Return unified frontend structure
    return NextResponse.json({
      success: true,
      years: [startYear, endYear],
      selectedMonths: selectedMonths,
      comparisonData: comparisonData, // Perfectly structured flat array
      allCategories: Array.from(allCategories),
      totalCategories: allCategories.size,
      totalItems: comparisonData.length,
    });
  } catch (error) {
    console.error("Database Engine Error:", error);
    return NextResponse.json(
      { error: error?.message || "Database Query Failed" },
      { status: 500 },
    );
  }
}
