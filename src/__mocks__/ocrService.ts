export const runOCR = jest.fn().mockResolvedValue("Tomato 10 200");

export const parseOCRText = jest.fn().mockReturnValue({
  parsedItems: [{ name: "Tomato", qty: 10, cost: 200 }],
  subTotal: 200
});
