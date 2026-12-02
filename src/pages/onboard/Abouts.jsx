import OnboardLayout from "../../layouts/onboardLayout";
import Testimonial from "../../components/testimonial/testimonial";
import Company from "./component/Company";
import Story from "./component/Story";
import Choose from "./component/Choose";
import { FooterWithSitemap } from "../../components/common/footer/footer";
import Seo from "../../components/seo/Seo";

const Abouts = () => {
  return (
    <>
      <OnboardLayout>
        <Seo
          title="About Us"
          path="/about-us"
          description="Discover Nushopa, your destination for fresh, locally-sourced farm produce delivered directly to your door."
        />

        <div>
          <Company />
        </div>

        <div className="my-4">
          <Story />
        </div>
        <div>
          <Choose />
        </div>
        <div className="py-10">
          <Testimonial />
        </div>
      </OnboardLayout>
      <FooterWithSitemap />
    </>
  );
};

export default Abouts;
