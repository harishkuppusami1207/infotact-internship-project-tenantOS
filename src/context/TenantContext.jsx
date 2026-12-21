
import React, { createContext, useContext, useEffect, useState } from "react";

const TenantContext = createContext();

export const TenantProvider = ({ children }) => {
  const [branding, setBranding] = useState({
    companyName: "ABC",
    primaryColor: "#2563eb",
    logo: ""
  });

  useEffect(() => {
    const hostname = window.location.hostname;
    const tenant = hostname.split(".")[0].toLowerCase();

    const mockData = {
      abc: {
        companyName: "ABC Company",
        primaryColor: "#2563eb",
        logo: ""
      },
      xyz: {
        companyName: "XYZ Company",
        primaryColor: "#16a34a",
        logo: ""
      }
    };

    const tenantBranding = mockData[tenant] || mockData.abc;

    setBranding(tenantBranding);

    document.documentElement.style.setProperty(
      "--primary-color",
      tenantBranding.primaryColor
    );
  }, []);

  return (
    <TenantContext.Provider value={branding}>
      {children}
    </TenantContext.Provider>
  );
};

export const useTenant = () => useContext(TenantContext);
