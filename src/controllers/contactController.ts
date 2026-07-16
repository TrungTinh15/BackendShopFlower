import { Request, Response } from 'express';
import Contact from '../models/Contact.ts';

export const createContact = async (req: Request, res: Response) => {
  try {
    const { name, email, subject, message } = req.body;
    if (!name || !email || !subject || !message) {
      return res.status(400).json({ message: 'Missing required fields' });
    }
    const contact = new Contact({ name, email, subject, message });
    await contact.save();
    res.status(201).json({ message: 'Message sent successfully' });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getContacts = async (req: Request, res: Response) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const count = await Contact.countDocuments();
    const contacts = await Contact.find({})
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip);

    res.json({
      contacts,
      page,
      pages: Math.ceil(count / limit),
      total: count,
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const updateContactStatus = async (req: Request, res: Response) => {
  try {
    const { status } = req.body;
    const contact = await Contact.findById(req.params.id);
    if (contact) {
      contact.status = status || contact.status;
      const updatedContact = await contact.save();
      res.json(updatedContact);
    } else {
      res.status(404).json({ message: 'Message not found' });
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
