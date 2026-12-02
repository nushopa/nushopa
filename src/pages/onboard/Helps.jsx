import Faq from "../../components/molecule/faq/faq";
import OnboardLayout from "../../layouts/onboardLayout";
import Seo from "../../components/seo/Seo";

const Helps = () => {
  return (
    <OnboardLayout>
      <Seo
        title="Help"
        path="/help"
        description="Need assistance? Nushopa is here to help! Explore our store's comprehensive resources and FAQs to find answers to your queries about farm-fresh produce, delivery, and more. Let us guide you through the journey of experiencing farm-to-table excellence!"
      />
      

      <Faq />
    </OnboardLayout>
  );
};

export default Helps;
