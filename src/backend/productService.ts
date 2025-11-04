// src/backend/productService.ts
import { v4 as uuidv4 } from "uuid";
import { DatabaseManager } from "./database";

export interface Product {
  product_id: string;
  product_title: string;
  product_price: number;
  product_description?: string;
  product_image?: string;
  product_category?: string;
  created_timestamp: string;
  updated_timestamp: string;
}

type CreateProductData = {
  product_title: string;
  product_price: number;
  product_description?: string;
  product_image?: string;
  product_category?: string;
};

type UpdateProductData = {
  product_title?: string;
  product_price?: number;
  product_description?: string;
  product_image?: string;
  product_category?: string;
};

class _ProductService {
  private db = DatabaseManager.getInstance();

  async getProducts(limit = 10, offset = 0, search?: string): Promise<{ products: Product[]; total: number }> {
    try {
      let whereClause = "";
      const params: any[] = [];

      if (search && search.trim()) {
        whereClause = `WHERE product_title LIKE ? OR product_description LIKE ? OR product_category LIKE ?`;
        const term = `%${search.trim()}%`;
        params.push(term, term, term);
      }

      const totalStmt = this.db.prepare(`SELECT COUNT(*) as count FROM products ${whereClause}`);
      const totalResult = totalStmt.get(...params) as { count: number };

      const stmt = this.db.prepare(`
        SELECT * FROM products
        ${whereClause}
        ORDER BY created_timestamp DESC
        LIMIT ? OFFSET ?
      `);

      const queryParams = [...params, limit, offset];
      const products = stmt.all(...queryParams) as Product[];

      return { products, total: totalResult.count };
    } catch (e) {
      console.error(e);
      throw new Error("Failed to get products");
    }
  }

  async getProduct(productId: string): Promise<Product | null> {
    try {
      const stmt = this.db.prepare("SELECT * FROM products WHERE product_id = ?");
      const product = stmt.get(productId) as Product;
      return product || null;
    } catch (e) {
      console.error(e);
      throw new Error("Failed to get product");
    }
  }

  async createProduct(data: CreateProductData): Promise<Product> {
    try {
      const productId = uuidv4();
      const now = new Date().toISOString();
      const stmt = this.db.prepare(`
        INSERT INTO products (
          product_id, product_title, product_price,
          product_description, product_image, product_category,
          created_timestamp, updated_timestamp
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `);
      stmt.run(productId, data.product_title, data.product_price, data.product_description || null, data.product_image || null, data.product_category || null, now, now);
      return await this.getProduct(productId) as Product;
    } catch (e) {
      console.error(e);
      throw new Error("Failed to create product");
    }
  }

  async updateProduct(productId: string, payload: UpdateProductData): Promise<Product | null> {
    try {
      const existing = await this.getProduct(productId);
      if (!existing) return null;

      const updates: string[] = [];
      const values: any[] = [];

      Object.entries(payload).forEach(([key, value]) => {
        if (value !== undefined) {
          updates.push(`${key} = ?`);
          values.push(value);
        }
      });

      if (updates.length === 0) return existing;

      updates.push("updated_timestamp = ?");
      values.push(new Date().toISOString());
      values.push(productId);

      const stmt = this.db.prepare(`UPDATE products SET ${updates.join(", ")} WHERE product_id = ?`);
      stmt.run(...values);
      return await this.getProduct(productId);
    } catch (e) {
      console.error(e);
      throw new Error("Failed to update product");
    }
  }

  async deleteProduct(productId: string): Promise<boolean> {
    try {
      const stmt = this.db.prepare("DELETE FROM products WHERE product_id = ?");
      const result = stmt.run(productId);
      return result.changes > 0;
    } catch (e) {
      console.error(e);
      throw new Error("Failed to delete product");
    }
  }
}

export const ProductService = {
  getService(): _ProductService {
    return new _ProductService();
  }
};
