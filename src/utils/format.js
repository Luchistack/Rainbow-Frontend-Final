export const money = (n) => `₦${Number(n).toLocaleString("en-NG")}`;

export const genRef = (prefix) => `${prefix}-${Math.floor(1000 + Math.random() * 9000)}`;
