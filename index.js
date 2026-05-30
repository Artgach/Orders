import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import {
  loadCatalog,
  getProductPrice,
} from "./lib/catalog.js";
import {
  buildRetentionOffer,
  formatRetentionMessage,
} from "./lib/retention.js";
import {
  buildOrderPayload,
  saveOrder,
  formatOrderSummary,
} from "./lib/order.js";
import { createPrompt, askChoice, askYesNo } from "./lib/prompt.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ORDERS_DIR = join(__dirname, "orders");

function printHeader() {
  console.log("\n=== Заявка на строительные материалы ===\n");
}

function printRegions(regions) {
  console.log("Выберите регион:");
  regions.forEach((region, index) => {
    console.log(`  ${index + 1}. ${region.name} (${region.shortName})`);
  });
  console.log("");
}

function printProducts(products, region) {
  console.log(`\nКаталог материалов — ${region.name} (${region.shortName}):\n`);
  products.forEach((product, index) => {
    const price = getProductPrice(product, region.id);
    console.log(
      `  ${index + 1}. [${product.category}] ${product.name} — ${price} руб.`
    );
  });
  console.log("");
}

async function selectRegion(rl, regions) {
  printRegions(regions);
  const index = await askChoice(rl, "Номер региона: ", 1, regions.length);
  return regions[index - 1];
}

async function selectProduct(rl, products, region) {
  printProducts(products, region);
  const index = await askChoice(rl, "Номер товара: ", 1, products.length);
  return products[index - 1];
}

async function confirmAndSave(rl, region, product, price, retention = null) {
  console.log(formatOrderSummary(region, product, price));

  const confirmed = await askYesNo(rl, "Оформляем заявку? (y/n): ");
  if (!confirmed) {
    return false;
  }

  const order = buildOrderPayload(region, { product, price, retention });
  mkdirSync(ORDERS_DIR, { recursive: true });
  const filePath = saveOrder(order, ORDERS_DIR);

  console.log("\nЗаявка сохранена: " + filePath);
  console.log("Номер заявки: " + order.orderId + "\n");
  return true;
}

async function handleRetention(rl, region, product, products) {
  const offer = buildRetentionOffer(product, region, products);
  console.log("\n" + formatRetentionMessage(offer, region) + "\n");

  const acceptOffer = await askYesNo(
    rl,
    "Принять специальное предложение? (y/n): "
  );

  if (!acceptOffer) {
    console.log("\nЗаявка не оформлена. До свидания!\n");
    return;
  }

  const retentionMeta =
    offer.type === "discount"
      ? { type: "discount", discountPercent: offer.discountPercent }
      : {
          type: "alternative",
          replacedProductId: offer.originalProduct.id,
          replacedProductName: offer.originalProduct.name,
        };

  await confirmAndSave(rl, region, offer.product, offer.price, retentionMeta);
}

async function main() {
  printHeader();

  const catalog = loadCatalog();
  const { regions, products } = catalog;
  const rl = createPrompt();

  try {
    const region = await selectRegion(rl, regions);
    const product = await selectProduct(rl, products, region);
    const price = getProductPrice(product, region.id);

    const saved = await confirmAndSave(rl, region, product, price);
    if (saved) {
      return;
    }

    await handleRetention(rl, region, product, products);
  } finally {
    rl.close();
  }
}

main().catch(console.error);
