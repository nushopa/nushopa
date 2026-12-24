import { createContext, useContext, useEffect, useRef } from "react";
import TawkMessengerReact from "@tawk.to/tawk-messenger-react";
import ErrorBoundary from "../common/ErrorBoundary.jsx";

const TawkContext = createContext(null);
export const useTawk = () => useContext(TawkContext);

export function TawkProvider({ children, user }) {
  const tawkRef = useRef();
  const propertyId = import.meta.env.VITE_TAWK_PROPERTY_ID;
  const widgetId = import.meta.env.VITE_TAWK_WIDGET_ID;

  const sendUser = () => {
    if (!user?.email) return;
    try {
      tawkRef.current?.setAttributes(
        { name: user.name, email: user.email },
        () => {},
      );
    } catch (error) {
      console.warn("Could not sync chat visitor details:", error);
    }
  };

  useEffect(sendUser, [user]);

  return (
    <TawkContext.Provider value={tawkRef}>
      {children}
      {propertyId && widgetId && (
        <ErrorBoundary fallback={null}>
          <TawkMessengerReact
            propertyId={propertyId}
            widgetId={widgetId}
            ref={tawkRef}
            onLoad={sendUser}
          />
        </ErrorBoundary>
      )}
    </TawkContext.Provider>
  );
}
