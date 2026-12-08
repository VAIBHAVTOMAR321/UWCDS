import React from 'react';

export default function ContactAccessibilityBar() {
  return (
    <div className="registration-topbar">
      <div className="registration-container registration-topbar-inner">
        <div className="registration-contact">
          <a href="tel:18001804253"><i className="fa-solid fa-phone" aria-hidden="true"></i> हेल्पलाइन: 1800-180-4253</a>
          <a href="mailto:support@uk.gov.in"><i className="fa-solid fa-envelope" aria-hidden="true"></i> support@uk.gov.in</a>
        </div>
        <div className="registration-accessibility" role="group" aria-label="पाठ का आकार">
          <button type="button" data-text-size="increase" aria-label="पाठ का आकार बढ़ाएँ">A+</button>
          <button type="button" data-text-size="reset" aria-label="पाठ का सामान्य आकार">A</button>
          <button type="button" data-text-size="decrease" aria-label="पाठ का आकार घटाएँ">A−</button>
        </div>
      </div>
    </div>
  );
}
