import mongoose from "mongoose";
const messageSchema = new mongoose.Schema(
  {
    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    senderName:
     { type: String, 
      required: true 
    },
    text: 
    { type: String, 
     required: true, 
     maxlength: 500 
      
    },
  },
  { timestamps: true }
);

export default mongoose.model("Message", messageSchema);
