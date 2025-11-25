import PolicyPageLayout from "@/components/PolicyPageLayout";
import { CreditCard, Shield } from "lucide-react";

const PaymentSecurity = () => {
  return (
    <PolicyPageLayout
      pageKey="payment-security"
      defaultTitle="Payment & Security"
      defaultMetaDescription="Learn about our accepted payment methods and how we protect your payment information securely."
      primaryIcon={CreditCard}
      secondaryIcon={Shield}
    />
  );
};

export default PaymentSecurity;
