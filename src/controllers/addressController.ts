import { Response } from 'express';
import Address from '../models/Address.ts';

export const getMyAddresses = async (req: any, res: Response) => {
  try {
    const addresses = await Address.find({ userId: req.user._id }).sort({ isDefault: -1, createdAt: -1 });
    res.json(addresses);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const createAddress = async (req: any, res: Response) => {
  try {
    const { fullName, phone, province, district, ward, detail, isDefault } = req.body;
    
    if (isDefault) {
      // Reset all other addresses to not default
      await Address.updateMany({ userId: req.user._id }, { isDefault: false });
    }

    const address = new Address({
      userId: req.user._id,
      fullName,
      phone,
      province,
      district,
      ward,
      detail,
      isDefault: isDefault || false,
    });

    const createdAddress = await address.save();
    res.status(201).json(createdAddress);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const updateAddress = async (req: any, res: Response) => {
  try {
    const { fullName, phone, province, district, ward, detail, isDefault } = req.body;
    const address = await Address.findById(req.params.id);

    if (address) {
      if (address.userId.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'Not authorized' });
      }

      if (isDefault && !address.isDefault) {
        // Reset all other addresses to not default
        await Address.updateMany({ userId: req.user._id }, { isDefault: false });
      }

      address.fullName = fullName || address.fullName;
      address.phone = phone || address.phone;
      address.province = province || address.province;
      address.district = district || address.district;
      address.ward = ward || address.ward;
      address.detail = detail || address.detail;
      address.isDefault = isDefault !== undefined ? isDefault : address.isDefault;

      const updatedAddress = await address.save();
      res.json(updatedAddress);
    } else {
      res.status(404).json({ message: 'Address not found' });
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteAddress = async (req: any, res: Response) => {
  try {
    const address = await Address.findById(req.params.id);
    if (address) {
      if (address.userId.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'Not authorized' });
      }
      await address.deleteOne();
      res.json({ message: 'Address removed' });
    } else {
      res.status(404).json({ message: 'Address not found' });
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
