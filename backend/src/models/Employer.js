const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const employerSchema = new mongoose.Schema(
  {
    businessName: { type: String, required: true, trim: true },
    phone:        { type: String, required: true, unique: true, trim: true },
    password:     { type: String, required: true, minlength: 6 },
    workingDays:  { type: Number, default: 26 },
    pfEnabled:    { type: Boolean, default: true },
    esiEnabled:   { type: Boolean, default: true },
    plan:         { type: String, enum: ["free", "pro"], default: "free" },
  },
  { timestamps: true }
);

employerSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

employerSchema.methods.matchPassword = async function (entered) {
  return await bcrypt.compare(entered, this.password);
};

module.exports = mongoose.model("Employer", employerSchema);
