/*
 * Persian numeral rendering (redesign v2 §2.2: index numerals ۰۱، ۰۲ …
 * as quiet labels). Shared by ProductCard and the Products header count.
 */

const PERSIAN_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];

function toPersianNumerals(value) {
  return String(value).replace(
    /\d/g,
    (digit) => PERSIAN_DIGITS[Number(digit)]
  );
}

export default toPersianNumerals;
