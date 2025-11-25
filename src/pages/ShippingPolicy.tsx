import PolicyPageLayout from "@/components/PolicyPageLayout";
import { Truck, Package } from "lucide-react";

const ShippingPolicy = () => {
  return (
    <PolicyPageLayout
      pageKey="shipping-policy"
      defaultTitle="Shipping Policy"
      defaultMetaDescription="Learn about our shipping process, delivery times, and COD terms for orders within India."
      primaryIcon={Truck}
      secondaryIcon={Package}
    />
  );
};

export default ShippingPolicy;
