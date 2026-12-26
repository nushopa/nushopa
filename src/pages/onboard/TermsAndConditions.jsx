import LegalDocumentPage from "./component/legal/LegalDocumentPage";
import legalDocuments from "../../data/legalDocuments.json";

const TermsAndConditions = () => (
  <LegalDocumentPage
    document={legalDocuments.terms}
    lastUpdated={legalDocuments.lastUpdated}
  />
);

export default TermsAndConditions;
