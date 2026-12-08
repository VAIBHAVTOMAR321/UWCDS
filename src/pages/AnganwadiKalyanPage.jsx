import React from 'react';
import SiteHeader from '../components/SiteHeader.jsx';
import SiteFooter from '../components/SiteFooter.jsx';
import ContactAccessibilityBar from '../components/ContactAccessibilityBar.jsx';
import { imageUrl } from '../utils/imageUrl.js';

/** Converted from the supplied anganwadi-kalyan-kosh.html; original wording and structure retained. */
export default function AnganwadiKalyanPage() {
  return (
    <div className="scheme-detail-page">
       <ContactAccessibilityBar /> <SiteHeader /> <main id="main-content">
  <nav className="scheme-detail-breadcrumb" aria-label="Breadcrumb"><a href="/">मुखपृष्ठ</a><span aria-hidden="true">/</span><span>आंगनवाड़ी कल्याण कोष</span></nav>
  <section className="scheme-detail-hero">
    <div className="scheme-detail-hero-inner">
      <p className="scheme-detail-kicker">UWCDS · आंगनवाड़ी कर्मियों का कल्याण</p>
      <h1>आंगनवाड़ी कल्याण कोष</h1>
      <p>कोष के बारे में उपलब्ध सार्वजनिक विभागीय जानकारी और आधिकारिक नियमों की पुष्टि के लिए मार्गदर्शन।</p>
    </div>
  </section>
  <div className="scheme-detail-main">
    <div className="scheme-detail-sidebar">
      <aside className="scheme-detail-aside">
        <h2>महत्वपूर्ण सूचना</h2>
        <ul>
          <li><i className="fa-solid fa-circle-info" aria-hidden="true"></i><span>पात्रता और सहायता राशि का अप्रमाणित दावा यहाँ नहीं किया गया है।</span></li>
          <li><i className="fa-solid fa-file-circle-check" aria-hidden="true"></i><span>नवीनतम शासनादेश/विभागीय दिशा-निर्देश से पुष्टि करें।</span></li>
        </ul>
      </aside>
      <figure className="scheme-detail-image">
        <img src={imageUrl('p8.jpeg')} alt="महिला एवं बाल कल्याण से संबंधित सांकेतिक चित्र" />
        <figcaption>योजना परिचय हेतु सांकेतिक चित्र</figcaption>
      </figure>
    </div>
    <div className="scheme-detail-content">
      <section className="scheme-detail-card">
        <h2>कोष का परिचय</h2>
        <p>“आंगनवाड़ी कल्याण कोष” इस पोर्टल में शामिल योजना/कोष का नाम है। विभागीय सार्वजनिक योजनाओं के पृष्ठों पर इस कोष के लिए वर्तमान लाभ, पात्रता, आवेदन प्रक्रिया और सहायता राशि का पर्याप्त सत्यापित विवरण नहीं मिला। इसलिए किसी विशेष वित्तीय लाभ या पात्रता को निश्चित रूप से प्रस्तुत नहीं किया जा रहा है।</p>
      </section>
      <section className="scheme-detail-card">
        <h2>वर्तमान विवरण की पुष्टि कैसे करें</h2>
        <ul>
          <li>अपने जनपद के जिला कार्यक्रम अधिकारी (DPO) या बाल विकास परियोजना अधिकारी (CDPO) से संपर्क कर लागू शासनादेश और आवेदन प्रक्रिया पूछें।</li>
          <li>पात्रता, लाभ/सहायता, आवश्यक दस्तावेज, आवेदन की समय-सीमा और संपर्क कार्यालय की लिखित/आधिकारिक पुष्टि लें।</li>
          <li>इस पृष्ठ को सरकारी आदेश उपलब्ध होने पर अद्यतन किया जाएगा।</li>
        </ul>
        <a className="scheme-detail-action" href="https://wecd.uk.gov.in/schemes-programmes/" target="_blank" rel="noopener noreferrer">महिला सशक्तिकरण एवं बाल विकास विभाग की योजनाएँ देखें <i className="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i></a>
      </section>
      <section className="scheme-detail-card scheme-source-note">
        <h2>स्रोत सीमा</h2>
        <p>यह पृष्ठ विभाग की सार्वजनिक वेबसाइट पर उपलब्ध योजनाओं की सूची और परिचय के आधार पर तैयार किया गया है। कोष के विशिष्ट संचालन नियम या लाभ की पुष्टि करने वाला सार्वजनिक आदेश नहीं मिला। यह जानकारी आवेदन/पात्रता की आधिकारिक पुष्टि का विकल्प नहीं है।</p>
        <a className="scheme-detail-action" href="https://wecd.uk.gov.in/about-department/introduction/" target="_blank" rel="noopener noreferrer">विभाग का परिचय देखें <i className="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i></a>
      </section>
    </div>
  </div>
</main> <footer className="reference-footer">
  <div className="reference-container reference-footer-inner">
    <a className="reference-footer-brand" href="/"><img src={imageUrl('p4.jpeg')} alt="" /><span><strong>UWCDS</strong><br />Uttarakhand Women & Child Development Society</span></a>
    <div className="reference-footer-links"><strong>महत्वपूर्ण लिंक</strong><a href="/">मुखपृष्ठ</a><a href="/#yojana">एकल महिला योजना</a></div>
    <div className="reference-footer-links"><strong>अन्य योजनाएँ</strong><a href="/bal-kalyan-nidhi">बाल कल्याण निधि</a><a href="/mukhyamantri-mahila-bal-bahumukhi-nidhi">बहुमुखी निधि</a></div>
    <p className="reference-footer-motto">सशक्त नारी – समृद्ध उत्तराखंड</p>
  </div>
</footer> 
    </div>
  );
}
