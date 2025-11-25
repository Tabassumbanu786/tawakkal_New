import PolicyPageLayout from "@/components/PolicyPageLayout";
import { FileText, Shield } from "lucide-react";

const TermsConditions = () => {
  return (
    <PolicyPageLayout
      pageKey="terms-conditions"
      defaultTitle="Terms & Conditions"
      defaultMetaDescription="Read our terms and conditions for using Tawakkal Watches website and services."
      primaryIcon={FileText}
      secondaryIcon={Shield}
    />
  );
};

export default TermsConditions;
