import mongoose from 'mongoose';

const featureSchema = new mongoose.Schema({
    iconName: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String, required: true }
});

const welcomeContentSchema = new mongoose.Schema({
    title: { type: String, required: true },
    subtitle: { type: String, required: true },
    features: [featureSchema],
}, { timestamps: true });

const WelcomeContent = mongoose.model('WelcomeContent', welcomeContentSchema);
export default WelcomeContent;
