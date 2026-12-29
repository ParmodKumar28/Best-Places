import bcrypt from "bcrypt";
import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true, maxlength: 40 },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    profile: String, // picture
    isAdmin: { type: Boolean, default: false }, // only ever set in the database
    shops: [{ type: mongoose.Schema.Types.ObjectId, ref: "Shop" }],
  },
  { timestamps: true },
);

userSchema.pre("save", async function () {
  if (this.isModified("password")) this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.matchPassword = function (password) {
  return bcrypt.compare(password, this.password);
};

export const User = mongoose.model("User", userSchema);
