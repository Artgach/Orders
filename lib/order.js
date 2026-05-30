import { writeFileSync } from "node:fs";
import { join } from "node:path";

export function buildOrderPayload(region, lineItem) {
  const { product, price, retention } = lineItem;

  return {
    orderId: `ORD-${Date.now()}`,
    createdAt: new Date().toISOString(),
    region: {
      id: region.id,
      name: region.name,
      shortName: region.shortName,
    },
    items: [
      {
        productId: product.id,
        name: product.name,
        category: product.category,
        unitPrice: price,
        quantity: 1,
      },
    ],
    total: price,
    retentionApplied: retention ?? null,
  };
}

export function saveOrder(order, outputDir) {
  const fileName = `${order.orderId}.json`;
  const filePath = join(outputDir, fileName);
  writeFileSync(filePath, JSON.stringify(order, null, 2), "utf-8");
  return filePath;
}

export function formatOrderSummary(region, product, price) {
  return [
    "",
    "——— Текущий заказ ———",
    "  Регион: " + region.name + " (" + region.shortName + ")",
    "  Товар: " + product.name,
    "  Категория: " + product.category,
    "  Цена: " + price + " руб.",
    "—————————————————————",
    "",
  ].join("\n");
}
