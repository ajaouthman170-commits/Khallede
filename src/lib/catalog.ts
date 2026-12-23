import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export type Category = "Abayas" | "Clothing" | "Sneakers";

export type Product = {
  id: string;
  name: string;
  category: Category;
  subcategory: string;
  price: number;
  oldPrice?: number;
  description: string;
  colors: string[];
  sizes: string[];
  stock: number;
  image: string;
  label?: "New" | "Bestseller" | "Sale";
};

const photos = {
  abaya: "https://images.unsplash.com/photo-1585487000160-6ebcfceb0d03?auto=format&fit=crop&w=1000&q=85",
  dress: "https://images.unsplash.com/photo-1539008835657-9e8e9680c956?auto=format&fit=crop&w=1000&q=85",
  sneakers: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1000&q=85",
};

export const initialProducts: Product[] = [
  { id: "abay-01", name: "The Noor Abaya", category: "Abayas", subcategory: "Dubai Abaya", price: 58000, description: "An elegant, fluid silhouette with a soft drape and considered details. Made for days that move effortlessly into evenings.", colors: ["Onyx", "Sand"], sizes: ["S", "M", "L", "XL"], stock: 8, image: photos.abaya, label: "Bestseller" },
  { id: "abay-02", name: "Safa Open Abaya", category: "Abayas", subcategory: "Open Abaya", price: 46500, description: "A lightweight open-front layer with a beautifully relaxed fit and understated finishing.", colors: ["Sand", "Olive"], sizes: ["S", "M", "L", "XL"], stock: 5, image: photos.abaya, label: "New" },
  { id: "abay-03", name: "Mira Kimono Set", category: "Abayas", subcategory: "Kimono Abaya", price: 72000, description: "A polished, modern kimono abaya in an elevated fabric that feels as beautiful as it looks.", colors: ["Espresso", "Onyx"], sizes: ["S", "M", "L"], stock: 4, image: photos.abaya },
  { id: "abay-04", name: "Layla Closed Abaya", category: "Abayas", subcategory: "Closed Abaya", price: 49500, description: "An easy, graceful closed abaya with a modest silhouette and a quietly beautiful finish.", colors: ["Onyx", "Olive"], sizes: ["S", "M", "L", "XL"], stock: 6, image: photos.abaya },
  { id: "abay-05", name: "Amani Premium Modestwear", category: "Abayas", subcategory: "Premium Modest Wear", price: 62500, description: "Modern modestwear, thoughtfully cut for a fluid fit and a confident, comfortable feel.", colors: ["Sand", "Espresso"], sizes: ["S", "M", "L"], stock: 3, image: photos.abaya, label: "New" },
  { id: "cloth-01", name: "Amara Occasion Dress", category: "Clothing", subcategory: "Dresses", price: 68500, description: "A graceful occasion dress with a clean neckline, feminine movement and timeless appeal.", colors: ["Ivory", "Burgundy"], sizes: ["S", "M", "L"], stock: 6, image: photos.dress, label: "Bestseller" },
  { id: "cloth-02", name: "Sculpted Two-Piece", category: "Clothing", subcategory: "Two-Piece Outfits", price: 52000, description: "A considered two-piece pairing designed to make getting dressed feel simple and special.", colors: ["Cream", "Black"], sizes: ["S", "M", "L", "XL"], stock: 7, image: photos.dress, label: "New" },
  { id: "cloth-03", name: "Everyday Linen Shirt", category: "Clothing", subcategory: "Tops", price: 28500, oldPrice: 35000, description: "An easy, breathable staple with a softly structured shape and a relaxed everyday feel.", colors: ["White", "Oat"], sizes: ["S", "M", "L", "XL"], stock: 10, image: photos.dress, label: "Sale" },
  { id: "cloth-04", name: "The Sunday Skirt", category: "Clothing", subcategory: "Skirts", price: 32000, description: "A versatile flowing skirt with a polished drape that makes everyday dressing feel special.", colors: ["Onyx", "Oat"], sizes: ["S", "M", "L"], stock: 5, image: photos.dress },
  { id: "cloth-05", name: "Soft Hours Casual Set", category: "Clothing", subcategory: "Casual Wear", price: 41500, description: "A relaxed, beautifully easy set for slower mornings, busy afternoons, and everything between.", colors: ["Cream", "Olive"], sizes: ["S", "M", "L", "XL"], stock: 7, image: photos.dress },
  { id: "cloth-06", name: "Evening Muse Co-ord", category: "Clothing", subcategory: "Elegant Outfits", price: 59500, description: "A polished two-piece with refined proportions for celebrations and evenings worth remembering.", colors: ["Burgundy", "Ivory"], sizes: ["S", "M", "L"], stock: 4, image: photos.dress, label: "New" },
  { id: "shoe-01", name: "The Studio Runner", category: "Sneakers", subcategory: "Lifestyle Sneakers", price: 39500, description: "A fresh everyday sneaker with a cushioned sole, clean lines and just the right amount of colour.", colors: ["White", "Rose"], sizes: ["37", "38", "39", "40", "41"], stock: 9, image: photos.sneakers, label: "New" },
  { id: "shoe-02", name: "Classic Court Sneaker", category: "Sneakers", subcategory: "Casual Sneakers", price: 34000, description: "A versatile low-top made for all-day comfort and effortless styling, wherever the day takes you.", colors: ["White", "Onyx"], sizes: ["37", "38", "39", "40", "41"], stock: 3, image: photos.sneakers, label: "Bestseller" },
  { id: "shoe-03", name: "City Pace Trainer", category: "Sneakers", subcategory: "Sports Sneakers", price: 44000, description: "Lightweight support meets a streamlined silhouette in this comfortable, ready-for-anything trainer.", colors: ["Rose", "White"], sizes: ["37", "38", "39", "40"], stock: 0, image: photos.sneakers },
  { id: "shoe-04", name: "Weekend Form Sneaker", category: "Sneakers", subcategory: "Women's Sneakers", price: 36500, description: "An easy-to-wear women's sneaker with a clean shape and soft cushioning for everyday plans.", colors: ["White", "Sand"], sizes: ["37", "38", "39", "40", "41"], stock: 5, image: photos.sneakers, label: "New" },
  { id: "shoe-05", name: "The New Classic", category: "Sneakers", subcategory: "Trending Sneakers", price: 42500, description: "A standout everyday profile with modern detailing and all-day comfort built in.", colors: ["Onyx", "White"], sizes: ["37", "38", "39", "40"], stock: 8, image: photos.sneakers, label: "Bestseller" },
];

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const supabase: SupabaseClient | null = url && key ? createClient(url, key) : null;

export async function fetchProducts(): Promise<Product[]> {
  if (!supabase) {
    const saved = localStorage.getItem("khadelle-products");
    return saved ? JSON.parse(saved) as Product[] : initialProducts;
  }
  const { data, error } = await supabase.from("products").select("*").order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).map((row) => ({
    id: row.id,
    name: row.name,
    category: row.category,
    subcategory: row.subcategory,
    price: row.price,
    oldPrice: row.old_price ?? undefined,
    description: row.description,
    colors: row.colors ?? [],
    sizes: row.sizes ?? [],
    stock: row.stock,
    image: row.image_url,
    label: row.label ?? undefined,
  }));
}

export async function saveProduct(product: Product, newImage?: File): Promise<void> {
  let image = product.image;
  if (!supabase) {
    const items = await fetchProducts();
    const updated = items.some((item) => item.id === product.id)
      ? items.map((item) => item.id === product.id ? product : item)
      : [product, ...items];
    localStorage.setItem("khadelle-products", JSON.stringify(updated));
    return;
  }
  if (newImage) {
    const path = `${crypto.randomUUID()}-${newImage.name.replace(/[^a-zA-Z0-9._-]/g, "")}`;
    const { error: uploadError } = await supabase.storage.from("product-images").upload(path, newImage, { upsert: false });
    if (uploadError) throw uploadError;
    image = supabase.storage.from("product-images").getPublicUrl(path).data.publicUrl;
  }
  const row = {
    name: product.name,
    category: product.category,
    subcategory: product.subcategory,
    price: product.price,
    old_price: product.oldPrice ?? null,
    description: product.description,
    colors: product.colors,
    sizes: product.sizes,
    stock: product.stock,
    image_url: image,
    label: product.label ?? null,
  };
  const result = product.id.startsWith("new-")
    ? await supabase.from("products").insert(row)
    : await supabase.from("products").update(row).eq("id", product.id);
  if (result.error) throw result.error;
}

export async function deleteProduct(product: Product): Promise<void> {
  if (!supabase) {
    const items = (await fetchProducts()).filter((item) => item.id !== product.id);
    localStorage.setItem("khadelle-products", JSON.stringify(items));
    return;
  }
  const { error } = await supabase.from("products").delete().eq("id", product.id);
  if (error) throw error;
}

export function formatPrice(price: number): string {
  return `₦${new Intl.NumberFormat("en-NG").format(price)}`;
}
