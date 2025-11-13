import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

import * as bcryptLib from 'bcrypt';
const bcrypt: typeof import('bcrypt') = bcryptLib;

// Ensure ESLint type safety for UUID function

export type UserDocument = User & Document;

@Schema({ timestamps: true, collection: 'users' })
export class User {
  // Primary key (UUID)
  @Prop({ type: String, default: uuidv4, unique: true })
  id: string;

  // Name fields
  @Prop({ type: String, required: true, trim: true, index: true })
  firstName: string;

  @Prop({ type: String, required: true, trim: true, index: true })
  lastName: string;

  // Auth fields
  @Prop({
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  })
  email: string;

  @Prop({ type: String, required: true, unique: true, trim: true })
  phone: string;

  @Prop({ type: String, required: true })
  password: string;

  // Optional fields
  @Prop({ type: String, default: '' })
  profileImage?: string;

  @Prop({
    type: String,
    default: 'customer',
    enum: ['customer', 'admin', 'seller'],
  })
  role: string;

  @Prop({ type: Boolean, default: true })
  isActive: boolean;

  @Prop({
    type: [
      {
        street: String,
        city: String,
        state: String,
        country: String,
        zipCode: String,
        isDefault: Boolean,
      },
    ],
    default: [],
  })
  addresses: Array<{
    street: string;
    city: string;
    state: string;
    country: string;
    zipCode: string;
    isDefault: boolean;
  }>;

  @Prop({ type: Boolean, default: false })
  isEmailVerified: boolean;

  @Prop({ type: Boolean, default: false })
  isPhoneVerified: boolean;

  @Prop({ type: String })
  resetPasswordToken?: string;

  @Prop({ type: Date })
  resetPasswordExpires?: Date;
}

export const UserSchema = SchemaFactory.createForClass(User);

// ✅ Password hashing before save
UserSchema.pre<UserDocument>('save', async function (next) {
  if (!this.isModified('password')) return next();

  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (err) {
    next(err as Error);
  }
});

// ✅ Useful indexes
UserSchema.index({ firstName: 1, lastName: 1 });
UserSchema.index({ email: 1 });
UserSchema.index({ phone: 1 });
