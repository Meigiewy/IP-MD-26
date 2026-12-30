export type MockProduct = {
  id: string;
  name: string;
  price: number;
};

export const mockCatalog: MockProduct[] = [
  {
    id: "notebook-001",
    name: "สมุด",
    price: 129,
  },
];

export function findMockProduct(productId: string) {
  return mockCatalog.find((product) => product.id === productId);
}
