import PolicyPageLayout from "@/components/PolicyPageLayout";
import { RefreshCw, Package } from "lucide-react";

const ReturnRefundPolicy = () => {
  return (
    <PolicyPageLayout
      pageKey="return-and-refund-policy"
      defaultTitle="Return & Refund Policy"
      defaultMetaDescription="Read our return and refund policy for orders within India. Learn about exchanges for damaged or defective items."
      primaryIcon={RefreshCw}
      secondaryIcon={Package}
    />
  );
};

export default ReturnRefundPolicy;
