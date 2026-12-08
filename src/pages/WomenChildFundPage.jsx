import React from 'react';
import SiteHeader from '../components/SiteHeader.jsx';
import SiteFooter from '../components/SiteFooter.jsx';
import ContactAccessibilityBar from '../components/ContactAccessibilityBar.jsx';
import { imageUrl } from '../utils/imageUrl.js';

/** Converted from the supplied mukhyamantri-mahila-bal-bahumukhi-nidhi.html; original wording and structure retained. */
export default function WomenChildFundPage() {
  return (
    <div className="scheme-detail-page">
       <ContactAccessibilityBar /> <SiteHeader /> <main id="main-content">
  <nav className="scheme-detail-breadcrumb" aria-label="Breadcrumb"><a href="/">मुखपृष्ठ</a><span aria-hidden="true">/</span><span>मुख्यमंत्री महिला एवं बाल बहुमुखी निधि</span></nav>
  <section className="scheme-detail-hero">
    <div className="scheme-detail-hero-inner">
      <p className="scheme-detail-kicker">UWCDS · महिला एवं बाल कल्याण</p>
      <h1>मुख्यमंत्री महिला एवं बाल बहुमुखी निधि</h1>
      <p>निधि से संबंधित उपलब्ध सार्वजनिक जानकारी और वर्तमान आधिकारिक निर्देशों तक पहुँच।</p>
    </div>
  </section>
  <div className="scheme-detail-main">
    <div className="scheme-detail-sidebar">
      <aside className="scheme-detail-aside">
        <h2>महत्वपूर्ण सूचना</h2>
        <ul>
          <li><i className="fa-solid fa-circle-info" aria-hidden="true"></i><span>पात्रता, अनुदान या लाभ की अप्रमाणित राशि प्रकाशित नहीं की गई है।</span></li>
          <li><i className="fa-solid fa-file-lines" aria-hidden="true"></i><span>निर्णय से पहले लागू शासनादेश और विभागीय पुष्टि लें।</span></li>
        </ul>
      </aside>
      <figure className="scheme-detail-image">
        <img src={imageUrl('p8.jpeg')} alt="महिला एवं बाल कल्याण से संबंधित सांकेतिक चित्र" />
        <figcaption>योजना परिचय हेतु सांकेतिक चित्र</figcaption>
      </figure>
    </div>
    <div className="scheme-detail-content">
      <section className="scheme-detail-card">
        <h2>उपलब्ध जानकारी</h2>
        <p>आपके द्वारा दिए गए नाम के अनुसार इस पोर्टल पर “मुख्यमंत्री महिला एवं बाल बहुमुखी निधि” को अलग योजना पृष्ठ के रूप में शामिल किया गया है। विभाग की सार्वजनिक योजनाओं की सूची/परिचय में इस निधि के वर्तमान संचालन नियम, पात्रता, सहायता राशि और आवेदन प्रक्रिया का विस्तृत सत्यापित विवरण उपलब्ध नहीं मिला। अतः इस पृष्ठ पर किसी निश्चित लाभ या आवेदन की पात्रता का दावा नहीं किया जा रहा है।</p>
      </section>
      <section className="scheme-detail-card">
        <h2>आधिकारिक विवरण प्राप्त करें</h2>
        <ul>
          <li>महिला सशक्तिकरण एवं बाल विकास विभाग से नवीनतम शासनादेश/योजना दिशा-निर्देश मांगें।</li>
          <li>पूछें कि योजना वर्तमान में लागू है या नहीं, आवेदन कौन कर सकता है, किन दस्तावेजों की आवश्यकता है और किस कार्यालय में आवेदन जमा करना है।</li>
          <li>वित्तीय सहायता से संबंधित स्वीकृत राशि और शर्तों की लिखित आधिकारिक पुष्टि लें।</li>
        </ul>
        <a className="scheme-detail-action" href="https://wecd.uk.gov.in/schemes-programmes/" target="_blank" rel="noopener noreferrer">विभागीय योजनाएँ देखें <i className="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i></a>
      </section>
      <section className="scheme-detail-card scheme-source-note">
        <h2>स्रोत सीमा</h2>
        <p>सार्वजनिक विभागीय वेबसाइट पर उपलब्ध योजनाओं की सूची और परिचय की समीक्षा में निधि के विशिष्ट वर्तमान नियम नहीं मिले। जानकारी प्रकाशित होने पर यह पृष्ठ अद्यतन किया जाना चाहिए। यह विवरण विभाग की आधिकारिक स्वीकृति/पात्रता सूचना का विकल्प नहीं है।</p>
        <a className="scheme-detail-action" href="https://wecd.uk.gov.in/about-department/introduction/" target="_blank" rel="noopener noreferrer">विभाग का परिचय देखें <i className="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i></a>
      </section>
    </div>
  </div>
</main> <footer className="reference-footer">
  <div className="reference-container reference-footer-inner">
    <a className="reference-footer-brand" href="/"><img src={imageUrl('p4.jpeg')} alt="" /><span><strong>UWCDS</strong><br />Uttarakhand Women & Child Development Society</span></a>
    <div className="reference-footer-links"><strong>महत्वपूर्ण लिंक</strong><a href="/">मुखपृष्ठ</a><a href="/#yojana">एकल महिला योजना</a></div>
    <div className="reference-footer-links"><strong>अन्य योजनाएँ</strong><a href="/anganwadi-kalyan-kosh">आंगनवाड़ी कल्याण कोष</a><a href="/bal-kalyan-nidhi">बाल कल्याण निधि</a></div>
    <p className="reference-footer-motto">सशक्त नारी – समृद्ध उत्तराखंड</p>
  </div>
</footer> 
    </div>
  );
}
