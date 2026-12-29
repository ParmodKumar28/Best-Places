import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
  {
    shop: { type: mongoose.Schema.Types.ObjectId, ref: "Shop", required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    text: { type: String, trim: true, maxlength: 1000 },
  },
  { timestamps: true },
);

// One review per person per place; writing again edits it
reviewSchema.index({ shop: 1, user: 1 }, { unique: true });

export const Review = mongoose.model("Review", reviewSchema);
