const habitSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    goal: { type: String, required: true }, // "4h", "15m", etc.

    tag: { type: [String], default: ["Action", "Mind", "Soul", "Body"] },

    reflection: { type: String, maxlength: 500 }, 

    streak: { type: Number, default: 0 },

    completed: {
      type: [Boolean],
      default: [false, false, false, false, false, false, false],
    },

    days: {
      type: [String],
      enum: [
        "Sunday",
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
      ],
      required: true,
    },

    lastUpdated: { type: Date, default: Date.now },
  },
  { timestamps: true },
);
