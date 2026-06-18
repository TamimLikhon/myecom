import User from '../models/usersModel.js';
import Joi from 'joi';

const adminRoleSchema = Joi.object({
  email: Joi.string().email().required(),
  role: Joi.string().valid('admin', 'superadmin').required(),
});

const demoteSchema = Joi.object({
  email: Joi.string().email().required(),
});

export async function getAdmins(req, res) {
  try {
    const admins = await User.find({ role: { $in: ['admin', 'superadmin'] } }).select('name email role');
    res.status(200).json({ success: true, data: admins });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
}

export async function upsertAdminRole(req, res) {
  const { email, role } = req.body;
  try {
    const { error } = adminRoleSchema.validate({ email, role });
    if (error) {
      return res.status(400).json({ success: false, message: error.details[0].message });
    }

    const existingUser = await User.findOne({ email });
    if (!existingUser) {
      return res.status(404).json({ success: false, message: 'User does not exist' });
    }

    existingUser.role = role;
    await existingUser.save();

    res.status(200).json({ success: true, message: 'User role updated' });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
}

export async function demoteAdmin(req, res) {
  const { email } = req.body;
  try {
    const { error } = demoteSchema.validate({ email });
    if (error) {
      return res.status(400).json({ success: false, message: error.details[0].message });
    }

    const existingUser = await User.findOne({ email });
    if (!existingUser) {
      return res.status(404).json({ success: false, message: 'User does not exist' });
    }

    existingUser.role = 'user';
    await existingUser.save();

    res.status(200).json({ success: true, message: 'Admin demoted to user' });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
}
