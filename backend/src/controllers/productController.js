import { db } from '../db/index.js';
import { products, clientProducts } from '../db/schema.js';
import { eq, desc, like } from 'drizzle-orm';

// Create a new product/service
export const createProduct = async (req, res) => {
  try {
    const { name, description, type, category, basePrice } = req.body;

    if (!name || !type || !basePrice) {
      return res.status(400).json({ error: 'Name, type, and base price are required' });
    }

    const [newProduct] = await db.insert(products).values({
      name,
      description: description || null,
      type,
      category: category || null,
      basePrice: parseFloat(basePrice),
    }).returning();

    res.status(201).json({
      message: 'Product created successfully',
      product: newProduct,
    });
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({ error: 'Failed to create product' });
  }
};

// Get all products
export const getAllProducts = async (req, res) => {
  try {
    const allProducts = await db.select().from(products).orderBy(desc(products.createdAt));
    res.json(allProducts);
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
};

// Get product by ID
export const getProductById = async (req, res) => {
  try {
    const { id } = req.params;

    const [product] = await db.select().from(products).where(eq(products.id, parseInt(id)));

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.json(product);
  } catch (error) {
    console.error('Get product error:', error);
    res.status(500).json({ error: 'Failed to fetch product' });
  }
};

// Update product
export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, type, category, basePrice, isActive } = req.body;

    const [updatedProduct] = await db.update(products)
      .set({
        name: name || undefined,
        description: description || undefined,
        type: type || undefined,
        category: category || undefined,
        basePrice: basePrice ? parseFloat(basePrice) : undefined,
        isActive: isActive !== undefined ? isActive : undefined,
        updatedAt: new Date(),
      })
      .where(eq(products.id, parseInt(id)))
      .returning();

    if (!updatedProduct) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.json({
      message: 'Product updated successfully',
      product: updatedProduct,
    });
  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({ error: 'Failed to update product' });
  }
};

// Delete product
export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const [deletedProduct] = await db.delete(products)
      .where(eq(products.id, parseInt(id)))
      .returning();

    if (!deletedProduct) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({ error: 'Failed to delete product' });
  }
};

// Get products by type
export const getProductsByType = async (req, res) => {
  try {
    const { type } = req.params;

    const typeProducts = await db.select()
      .from(products)
      .where(eq(products.type, type))
      .orderBy(desc(products.createdAt));

    res.json(typeProducts);
  } catch (error) {
    console.error('Get products by type error:', error);
    res.status(500).json({ error: 'Failed to fetch products by type' });
  }
};

// Get products by category
export const getProductsByCategory = async (req, res) => {
  try {
    const { category } = req.params;

    const categoryProducts = await db.select()
      .from(products)
      .where(eq(products.category, category))
      .orderBy(desc(products.createdAt));

    res.json(categoryProducts);
  } catch (error) {
    console.error('Get products by category error:', error);
    res.status(500).json({ error: 'Failed to fetch products by category' });
  }
};

// Get all active products
export const getActiveProducts = async (req, res) => {
  try {
    const activeProducts = await db.select()
      .from(products)
      .where(eq(products.isActive, true))
      .orderBy(desc(products.createdAt));

    res.json(activeProducts);
  } catch (error) {
    console.error('Get active products error:', error);
    res.status(500).json({ error: 'Failed to fetch active products' });
  }
};

// Get product types for filtering
export const getProductTypes = async (req, res) => {
  try {
    // This is a simple workaround - in production you might want a dedicated types table
    const allProducts = await db.select({ type: products.type }).from(products);
    const uniqueTypes = [...new Set(allProducts.map(p => p.type))];
    res.json(uniqueTypes);
  } catch (error) {
    console.error('Get product types error:', error);
    res.status(500).json({ error: 'Failed to fetch product types' });
  }
};

// Get product categories for filtering
export const getProductCategories = async (req, res) => {
  try {
    const allProducts = await db.select({ category: products.category }).from(products);
    const uniqueCategories = [...new Set(allProducts.map(p => p.category).filter(c => c !== null))];
    res.json(uniqueCategories);
  } catch (error) {
    console.error('Get product categories error:', error);
    res.status(500).json({ error: 'Failed to fetch product categories' });
  }
};
