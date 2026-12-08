import React from 'react';
import SiteHeader from '../components/SiteHeader.jsx';
import SiteFooter from '../components/SiteFooter.jsx';
import ContactAccessibilityBar from '../components/ContactAccessibilityBar.jsx';
import { imageUrl } from '../utils/imageUrl.js';

/** Converted from the supplied bal-kalyan-nidhi.html; original wording and structure retained. */
export default function BalKalyanPage() {
  return (
    <div className="scheme-detail-page">
       <ContactAccessibilityBar /> <SiteHeader /> <main id="main-content">
  <nav className="scheme-detail-breadcrumb" aria-label="Breadcrumb"><a href="/">मुखपृष्ठ</a><span aria-hidden="true">/</span><span>बाल कल्याण निधि (किशोरी बालिका प्रोत्साहन योजना)</span></nav>
  <section className="scheme-detail-hero">
    <div className="scheme-detail-hero-inner">
      <p className="scheme-detail-kicker">UWCDS · बाल विकास और शिक्षा</p>
      <h1>बाल कल्याण निधि</h1>
      <p>बच्चों के सर्वांगीण विकास तथा मेधावी बालिकाओं की शिक्षा को प्रोत्साहित करने के लिए संचालित पहल।</p>
    </div>
  </section>
  <div className="scheme-detail-main">
    <div className="scheme-detail-sidebar">
      <aside className="scheme-detail-aside">
        <h2>मुख्य जानकारी</h2>
        <ul>
          <li><i className="fa-solid fa-calendar" aria-hidden="true"></i><span>निधि की स्थापना वर्ष 2006</span></li>
          <li><i className="fa-solid fa-mobile-screen-button" aria-hidden="true"></i><span>11 अक्टूबर 2026 के विवरण में 149 बालिकाएँ</span></li>
          <li><i className="fa-solid fa-award" aria-hidden="true"></i><span>वर्ष 2020-26 में कुल 2,178 बालिकाएँ</span></li>
        </ul>
      </aside>
      <figure className="scheme-detail-image">
        <img src={imageUrl('p6.jpeg')} alt="बाल कल्याण निधि से संबंधित योजना चित्र" />
        <figcaption>बाल कल्याण निधि</figcaption>
      </figure>
    </div>
    <div className="scheme-detail-content">
      <section className="scheme-detail-card">
        <h2>योजना की पृष्ठभूमि</h2>
        <p>बाल कल्याण निधि की स्थापना वर्ष 2006 में हुई। इसका उद्देश्य बालकों के सर्वांगीण विकास के साथ-साथ मेधावी बालिकाओं की उच्च शिक्षा को प्रोत्साहित करना और उन्हें आगे बढ़ने के अवसर उपलब्ध कराना है।</p>
        <h3>किशोरी बालिका प्रोत्साहन</h3>
        <p>मेधावी बालिकाओं को स्मार्टफोन वितरण से शिक्षा और डिजिटल संसाधनों तक उनकी पहुँच को बढ़ावा मिलता है।</p>
      </section>
      <section className="scheme-detail-card">
        <h2>योजना की उपलब्धियाँ</h2>
        <div className="scheme-detail-stats">
          <div className="scheme-detail-stat"><strong>2006</strong><span>निधि की स्थापना का वर्ष</span></div>
          <div className="scheme-detail-stat"><strong>149</strong><span>11 अक्टूबर 2026 के विवरण में बालिकाएँ</span></div>
          <div className="scheme-detail-stat"><strong>2,178</strong><span>वर्ष 2020-26 में लाभार्थी बालिकाएँ</span></div>
        </div>
        <p>वर्ष 2020-26 की अवधि में कुल 2,178 बालिकाएँ लाभान्वित हुईं। स्मार्टफोन वितरण से शिक्षा और डिजिटल संसाधनों तक पहुँच को बढ़ावा मिला। विभिन्न वर्षों के वितरण और चयन मानदंडों की जानकारी के लिए नवीनतम विभागीय आदेश देखें।</p>
      </section>
      <section className="scheme-detail-card scheme-source-note">
        <h2>पात्रता एवं आवेदन</h2>
        <p>लाभार्थियों के चयन, पात्रता तथा आवेदन संबंधी नवीनतम जानकारी के लिए विभागीय निर्देश देखें। यहाँ दिए गए आँकड़े वर्तमान आवेदन अवधि की पुष्टि नहीं करते।</p>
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
