import React from "react";

export const DecorativeBlobs = () => {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <svg
        className="absolute top-0 left-0 transform -translate-x-1/2 -translate-y-1/2"
        width="500"
        height="500"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle cx="250" cy="250" r="250" fill="#4f46e5" fillOpacity="0.1" />
      </svg>
      <svg
        className="absolute bottom-0 right-0 transform translate-x-1/2 translate-y-1/2"
        width="400"
        height="400"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle cx="200" cy="200" r="200" fill="#6366f1" fillOpacity="0.1" />
      </svg>
    </div>
  );
};
