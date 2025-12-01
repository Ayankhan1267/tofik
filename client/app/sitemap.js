export const revalidate = 86400; // revalidate once per day

export default async function sitemap() {
  const baseUrl = "https://rabtnaturals.com";

  let products = [];

  try {
    const res = await fetch(
      `${baseUrl}/api/v1/products?page=1&limit=100`,
      {
        next: { revalidate: 86400 }
      }
    );

    const data = await res.json();

    // ✔ Correct extraction based on your response
    products = data?.data?.products || [];

  } catch (error) {
    console.error("Failed to fetch products", error);
  }

  const productUrls = products.map((p) => ({
    url: `${baseUrl}/products/${p.slug}/${p.id}`,
    lastModified: new Date(),
  }));

  return [
    { url: `${baseUrl}/`, lastModified: new Date() },
    { url: `${baseUrl}/about`, lastModified: new Date() },
    { url: `${baseUrl}/privacy`, lastModified: new Date() },
    { url: `${baseUrl}/products`, lastModified: new Date() },
    { url: `${baseUrl}/refund-policy`, lastModified: new Date() },
    { url: `${baseUrl}/shipping-policy`, lastModified: new Date() },
    { url: `${baseUrl}/skin-analysis`, lastModified: new Date() },
    { url: `${baseUrl}/terms`, lastModified: new Date() },

    ...productUrls,
  ];
}
