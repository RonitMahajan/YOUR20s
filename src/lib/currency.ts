export const formatPrice = (price: number): string => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
};

export const convertToINR = (price: number): number => {
  return price;
};

export const getINRPrice = (price: number): string => {
  return formatPrice(price);
};
