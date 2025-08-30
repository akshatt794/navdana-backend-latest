const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        trim: true
    },
    password: {
        type: String,
        required: true
    },
    DOB: {
        type: Date,
    },
    role: {
        type: String,
        enum: ['customer', 'manager', 'admin'],
        default: 'customer'
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
        match: [/^\S+@\S+\.\S+$/, 'Please use a valid email address']
    },
    phoneNumber: {
        type: String,
        trim: true,
        validate: {
            validator: function (v) {
                return /^\d{10}$/.test(v); // Adjust for your country
            },
            message: props => `${props.value} is not a valid phone number!`
        }
    },
    orders: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Order'
        }
    ],
    // ===== Add password reset fields =====
    canResetPassword: {
        type: Boolean,
        default: false
    },
    resetPasswordToken: String,
    resetPasswordExpires: Date

}, { timestamps: true });


userSchema.pre("save", async function (next) {
    const thisUser = this;
    if (!thisUser.isModified("password")) return next();

    try {
        const salt = await bcrypt.genSalt(10);
        thisUser.password = await bcrypt.hash(thisUser.password, salt);
        next();
    } catch (err) {
        next(err);
    }
});

userSchema.pre("findOneAndUpdate", async function (next) {
    const update = this.getUpdate();

    if (update.password) {
        try {
            const salt = await bcrypt.genSalt(10);
            update.password = await bcrypt.hash(update.password, salt);
        } catch (err) {
            return next(err);
        }
    }

    next();
});

userSchema.methods.comparePassword = async function (mypwd) {
    try {
        return await bcrypt.compare(mypwd, this.password);
    } catch (err) {
        throw err;
    }
};

const User = mongoose.models.Users || mongoose.model("Users", userSchema);
module.exports = User;
