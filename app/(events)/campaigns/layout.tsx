import React from "react";

const layout = ({ children }: { children: React.ReactNode }) => {
  return <div className="overflow-y-auto w-full">{children}</div>;
};

export default layout;
