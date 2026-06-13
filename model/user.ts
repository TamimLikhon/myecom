import mongoose, { Schema, model, models } from "mongoose";

interface IUser {
  name: string;
  email: string;
  role: 'user' | 'moderator' | 'admin' | 'superadmin';
  imageUrl: string;
  location: string;
  phone: number;
  address: string;
  region: string;
  profileCompleted: boolean;
  _id: mongoose.Types.ObjectId;
}

const userSchema = new Schema<IUser>(
  {
    	name: {
			type: String,
			required: true,
		},
		email: {
			type: String,
			required: true,
			unique: true,
		},
		imageUrl: {
			type: String,
		},
		role: {
			type: String,
			enum: ['user', 'moderator', 'admin', 'superadmin'],
			default: 'user',
		},
		location: {
			type: String,
		},
		phone: {
			type: Number,
		},
		address: {
			type: String,
		},
		region: {
			type: String,
		},

		profileCompleted: {
			type: Boolean,
			default: false,
		},
  },
  {
    timestamps: true,
  }
);


const User = models?.User || model<IUser>("User", userSchema);

export default User;