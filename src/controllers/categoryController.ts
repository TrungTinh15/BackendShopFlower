import { Request, Response } from 'express';
import Category from '../models/Category.ts';
import slugify from 'slugify';

export const getCategories = async (req: Request, res: Response) => {
  const categories = await Category.find({}).populate('parentId', 'name');
  res.json(categories);
};

export const createCategory = async (req: Request, res: Response) => {
  try {
    const { name, parentId } = req.body;
    if (!name) {
      return res.status(400).json({ message: 'Category name is required' });
    }
    const category = new Category({
      name,
      slug: slugify(name, { lower: true }),
      parentId: parentId || null,
    });
    const createdCategory = await category.save();
    res.status(201).json(createdCategory);
  } catch (error: any) {
    console.error('Error creating category:', error);
    res.status(500).json({ message: error.message || 'Server error while creating category' });
  }
};

export const updateCategory = async (req: Request, res: Response) => {
  try {
    const { name, parentId } = req.body;
    const category = await Category.findById(req.params.id);
    if (category) {
      category.name = name || category.name;
      category.slug = name ? slugify(name, { lower: true }) : category.slug;
      category.parentId = parentId !== undefined ? parentId : category.parentId;
      const updatedCategory = await category.save();
      res.json(updatedCategory);
    } else {
      res.status(404).json({ message: 'Category not found' });
    }
  } catch (error: any) {
    console.error('Error updating category:', error);
    res.status(500).json({ message: error.message || 'Server error while updating category' });
  }
};

export const deleteCategory = async (req: Request, res: Response) => {
  try {
    const category = await Category.findById(req.params.id);
    if (category) {
      await category.deleteOne();
      res.json({ message: 'Category removed' });
    } else {
      res.status(404).json({ message: 'Category not found' });
    }
  } catch (error: any) {
    console.error('Error deleting category:', error);
    res.status(500).json({ message: error.message || 'Server error while deleting category' });
  }
};
