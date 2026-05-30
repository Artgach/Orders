import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const catalogPath = join(__dirname, "..", "data", "catalog.json");

export function loadCatalog() {
  return JSON.parse(readFileSync(catalogPath, "utf-8"));
}

export function getProductPrice(product, regionId) {
  const price = product.prices[regionId];
  if (price === undefined) {
    throw new Error(`Цена для региона "${regionId}" не найдена`);
  }
  return price;
}

export function getProductsInCategory(products, category) {
  return products.filter((p) => p.category === category);
}

export function findCheapestInCategory(products, category, regionId) {
  const inCategory = getProductsInCategory(products, category);
  if (inCategory.length === 0) {
    return null;
  }

  return inCategory.reduce((cheapest, current) => {
    const currentPrice = getProductPrice(current, regionId);
    const cheapestPrice = getProductPrice(cheapest, regionId);
    return currentPrice < cheapestPrice ? current : cheapest;
  });
}
