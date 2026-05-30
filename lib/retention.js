import { findCheapestInCategory, getProductPrice } from "./catalog.js";

export function buildRetentionOffer(product, region, products) {
  const regionId = region.id;
  const currentPrice = getProductPrice(product, regionId);
  const cheapest = findCheapestInCategory(products, product.category, regionId);
  const cheapestPrice = getProductPrice(cheapest, regionId);

  if (cheapest.id === product.id) {
    const discountedPrice = Math.round(currentPrice * 0.95);
    return {
      type: "discount",
      product,
      price: discountedPrice,
      originalPrice: currentPrice,
      discountPercent: 5,
    };
  }

  return {
    type: "alternative",
    product: cheapest,
    price: cheapestPrice,
    originalProduct: product,
    originalPrice: currentPrice,
  };
}

export function formatRetentionMessage(offer, region) {
  const currency = "руб.";

  if (offer.type === "discount") {
    return [
      "Вы выбрали самый доступный товар в категории «" + offer.product.category + "».",
      "Специальное предложение: скидка " + offer.discountPercent + "%.",
      "",
      "  Товар: " + offer.product.name,
      "  Было: " + offer.originalPrice + " " + currency,
      "  Со скидкой: " + offer.price + " " + currency + " (регион " + region.shortName + ")",
    ].join("\n");
  }

  return [
    "В категории «" + offer.product.category + "» есть более выгодный вариант:",
    "",
    "  Было: " + offer.originalProduct.name + " — " + offer.originalPrice + " " + currency,
    "  Предложение: " + offer.product.name + " — " + offer.price + " " + currency,
    "  (регион " + region.shortName + ")",
  ].join("\n");
}
