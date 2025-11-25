import PolicyPageLayout from "@/components/PolicyPageLayout";
import { Shield, Lock } from "lucide-react";

const PrivacyPolicy = () => {
  return (
    <PolicyPageLayout
      pageKey="privacy-policy"
      defaultTitle="Privacy Policy"
      defaultMetaDescription="Read our privacy policy to understand how we collect, use, and protect your personal information."
      primaryIcon={Shield}
      secondaryIcon={Lock}
    />
  );
};

export default PrivacyPolicy;
