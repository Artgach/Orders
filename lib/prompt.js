import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

export function createPrompt() {
  return readline.createInterface({ input, output });
}

export async function askChoice(rl, question, min, max) {
  while (true) {
    const answer = (await rl.question(question)).trim();

    if (!/^\d+$/.test(answer)) {
      console.log("Введите номер из списка (целое число).");
      continue;
    }

    const value = Number.parseInt(answer, 10);
    if (value < min || value > max) {
      console.log(`Выберите число от ${min} до ${max}.`);
      continue;
    }

    return value;
  }
}

export async function askYesNo(rl, question) {
  while (true) {
    const answer = (await rl.question(question)).trim().toLowerCase();

    if (answer === "y" || answer === "д" || answer === "yes") {
      return true;
    }
    if (answer === "n" || answer === "н" || answer === "no") {
      return false;
    }

    console.log('Ответьте "y" (да) или "n" (нет).');
  }
}
