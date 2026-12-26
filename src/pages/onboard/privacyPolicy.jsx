import LegalDocumentPage from "./component/legal/LegalDocumentPage";
import legalDocuments from "../../data/legalDocuments.json";

const PrivacyPolicy = () => (
  <LegalDocumentPage
    document={legalDocuments.privacy}
    lastUpdated={legalDocuments.lastUpdated}
  />
);

export default PrivacyPolicy;
