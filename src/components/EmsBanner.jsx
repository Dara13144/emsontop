import React from 'react';

export default function EmsBanner() {
  return (
    <div className="w-full overflow-hidden rounded-lg border border-[#dadce0] bg-white shadow-sm">
      <img
        src="/ems-banner.png"
        alt="EMS Emergency Medical Services Banner"
        className="h-auto w-full object-cover"
      />
    </div>
  );
}
