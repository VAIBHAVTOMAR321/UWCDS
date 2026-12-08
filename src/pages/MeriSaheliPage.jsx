import React from 'react';
import SiteHeader from '../components/SiteHeader.jsx';
import SiteFooter from '../components/SiteFooter.jsx';
import ContactAccessibilityBar from '../components/ContactAccessibilityBar.jsx';
import { imageUrl } from '../utils/imageUrl.js';

/** Converted from the supplied meri-saheli-sanitary-napkin-yojana.html; original wording and structure retained. */
export default function MeriSaheliPage() {
  return (
    <div className="scheme-detail-page">
       <ContactAccessibilityBar /> <SiteHeader /> <main id="main-content">
  <nav className="scheme-detail-breadcrumb" aria-label="Breadcrumb"><a href="/">मुखपृष्ठ</a><span aria-hidden="true">/</span><span>मेरी सहेली सैनेटरी नैपकिन योजना</span></nav>
  <section className="scheme-detail-hero">
    <div className="scheme-detail-hero-inner">
      <p className="scheme-detail-kicker">UWCDS · स्वास्थ्य और स्वच्छता</p>
      <h1>मेरी सहेली सैनेटरी नैपकिन योजना</h1>
      <p>किशोरियों और महिलाओं के लिए मासिक धर्म स्वच्छता सामग्री की सुलभ उपलब्धता और जागरूकता को बढ़ावा देने की पहल।</p>
    </div>
  </section>
  <div className="scheme-detail-main">
    <div className="scheme-detail-sidebar">
      <aside className="scheme-detail-aside">
        <h2>प्रमुख आँकड़े</h2>
        <ul>
          <li><i className="fa-solid fa-pump-soap" aria-hidden="true"></i><span>वित्तीय वर्ष 2023-24 में 10,013 वेंडिंग मशीनें उपलब्ध कराई गईं</span></li>
          <li><i className="fa-solid fa-box" aria-hidden="true"></i><span>वित्तीय वर्ष 2025-26 तक 77,272,533 नैपकिन का कुल वितरण</span></li>
          <li><i className="fa-solid fa-heart" aria-hidden="true"></i><span>स्वच्छता, स्वास्थ्य और गरिमा पर केंद्रित</span></li>
        </ul>
      </aside>
      <figure className="scheme-detail-image">
        <img src={imageUrl('p10.jpeg')} alt="मेरी सहेली सैनेटरी नैपकिन योजना की वेंडिंग मशीन" />
        <figcaption>मेरी सहेली सैनेटरी नैपकिन योजना</figcaption>
      </figure>
    </div>
    <div className="scheme-detail-content">
      <section className="scheme-detail-card">
        <h2>योजना का उद्देश्य</h2>
        <p>महिलाओं एवं किशोरियों को गुणवत्तापूर्ण सैनेटरी नैपकिन उपलब्ध कराना, मासिक धर्म से जुड़ी स्वच्छता और स्वास्थ्य के प्रति जागरूकता बढ़ाना तथा विद्यालयों/समुदायों में आसान उपलब्धता को प्रोत्साहित करना।</p>
      </section>
      <section className="scheme-detail-card">
        <h2>वितरण व्यवस्था</h2>
        <ul>
          <li>वित्तीय वर्ष 2018-19 से 2023-24 तक छह नैपकिन के पैकेट का खरीद मूल्य ₹11.40 और लाभार्थी मूल्य ₹6.00 था। प्रति पैकेट ₹1.00 प्रोत्साहन का प्रावधान भी था।</li>
          <li>वित्तीय वर्ष 2023-24 में वेंडिंग मशीनों से ₹5 में दो नैपकिन उपलब्ध कराने की व्यवस्था थी।</li>
          <li>वित्तीय वर्ष 2024-25 से प्रीमियम नैपकिन का मूल्य ₹3.69 प्रति पैड, ₹1.19 अनुदान और मशीन/आंगनवाड़ी कार्यकर्ता के माध्यम से ₹2.50 में वितरण का प्रावधान था।</li>
        </ul>
        <div className="scheme-detail-stats">
          <div className="scheme-detail-stat"><strong>10,013</strong><span>वित्तीय वर्ष 2023-24 में उपलब्ध कराई गई वेंडिंग मशीनें</span></div>
          <div className="scheme-detail-stat"><strong>77,272,533</strong><span>वित्तीय वर्ष 2025-26 तक वितरित नैपकिन</span></div>
        </div>
      </section>
      <section className="scheme-detail-card scheme-source-note">
        <h2>वर्तमान मूल्य और उपलब्धता</h2>
        <p>यहाँ दिए गए मूल्य पूर्व वित्तीय वर्षों की दरें हैं। वर्तमान कीमत, उपलब्धता, पात्रता और वितरण केंद्र की जानकारी अपने नज़दीकी आंगनवाड़ी केंद्र या विभाग से प्राप्त करें।</p>
        <a className="scheme-detail-action" href="https://wecd.uk.gov.in/schemes-programmes/" target="_blank" rel="noopener noreferrer">विभागीय योजनाएँ देखें <i className="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i></a>
      </section>
    </div>
  </div>
</main> <footer className="reference-footer">
  <div className="reference-container reference-footer-inner">
    <a className="reference-footer-brand" href="/"><img src={imageUrl('p4.jpeg')} alt="" /><span><strong>UWCDS</strong><br />Uttarakhand Women & Child Development Society</span></a>
    <div className="reference-footer-links"><strong>महत्वपूर्ण लिंक</strong><a href="/">मुखपृष्ठ</a><a href="/#yojana">एकल महिला योजना</a></div>
    <div className="reference-footer-links"><strong>अन्य योजनाएँ</strong><a href="/uttarakhand-mahila-samekit-vikas-yojana">समेकित विकास योजना</a><a href="/mukhyamantri-mahila-satat-ajivika-yojana">सतत आजीविका योजना</a></div>
    <p className="reference-footer-motto">सशक्त नारी – समृद्ध उत्तराखंड</p>
  </div>
</footer> 
    </div>
  );
}
