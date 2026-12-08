import React from 'react';
import SiteHeader from '../components/SiteHeader.jsx';
import SiteFooter from '../components/SiteFooter.jsx';
import ContactAccessibilityBar from '../components/ContactAccessibilityBar.jsx';
import { imageUrl } from '../utils/imageUrl.js';

/** Converted from the supplied about-uwcds.html; original wording and structure retained. */
export default function AboutPage() {
  return (
    <div className="about-uwcds-page">
       <ContactAccessibilityBar /> <SiteHeader /> <main id="main-content">
  <nav className="about-uwcds-breadcrumb" aria-label="Breadcrumb"><a href="/">मुखपृष्ठ</a><span aria-hidden="true">/</span><span>About UWCDS</span></nav>
  <section className="about-uwcds-hero">
    <div className="about-uwcds-hero-inner">
      <p className="about-uwcds-kicker"><i className="fa-solid fa-landmark" aria-hidden="true"></i> UTTARAKHAND WOMEN & CHILD DEVELOPMENT SOCIETY</p>
      <h1>उत्तराखण्ड महिला एवं बाल विकास समिति</h1>
      <p>महिला सशक्तिकरण एवं बाल विकास विभाग, उत्तराखण्ड के उद्देश्यों को आगे बढ़ाने वाली राज्य स्तरीय समिति।</p>
    </div>
  </section>
  <section className="about-uwcds-facts" aria-label="समिति के बारे में मुख्य तथ्य">
    <article className="about-uwcds-fact">
      <span className="about-uwcds-fact-icon"><i className="fa-solid fa-calendar-check" aria-hidden="true"></i></span>
      <div><strong>2002</strong><span>समिति का गठन</span></div>
    </article>
    <article className="about-uwcds-fact">
      <span className="about-uwcds-fact-icon"><i className="fa-solid fa-scale-balanced" aria-hidden="true"></i></span>
      <div><strong>1860</strong><span>सोसायटी पंजीकरण अधिनियम</span></div>
    </article>
    <article className="about-uwcds-fact">
      <span className="about-uwcds-fact-icon"><i className="fa-solid fa-people-roof" aria-hidden="true"></i></span>
      <div><strong>UWCDS</strong><span>उत्तराखण्ड महिला एवं बाल विकास समिति</span></div>
    </article>
  </section>
  <section className="about-uwcds-overview">
    <article className="about-uwcds-overview-card">
      <p className="about-uwcds-section-kicker">हमारी पहचान</p>
      <h2>महिला एवं बाल विकास के लिए समन्वित पहल</h2>
      <p>उत्तराखण्ड महिला एवं बाल विकास समिति (UWCDS) का गठन वर्ष 2002 में सोसायटी पंजीकरण अधिनियम, 1860 के अंतर्गत किया गया। समिति, महिला सशक्तिकरण एवं बाल विकास विभाग, उत्तराखण्ड से संबद्ध होकर महिलाओं, किशोरियों और बच्चों के कल्याण से जुड़ी पहलों को सहयोग देती है।</p>
      <p>समिति की महासभा और प्रबंध कार्यकारिणी में शासन तथा विभाग के पदाधिकारियों की भूमिका निर्धारित है। यह पदाधारित व्यवस्था नीतिगत मार्गदर्शन, प्रशासनिक समन्वय और योजनाओं के संचालन को दिशा देती है।</p>
    </article>
    <aside className="about-uwcds-purpose">
      <span className="about-uwcds-purpose-icon"><i className="fa-solid fa-hands-holding-child" aria-hidden="true"></i></span>
      <h2>कार्य का केंद्र</h2>
      <p>महिलाओं, किशोरियों और बच्चों के लिए कल्याणकारी योजनाओं तथा विकास गतिविधियों को सहयोग और समन्वय प्रदान करना।</p>
      <a href="/#yojana">हमारी योजनाएँ देखें <i className="fa-solid fa-arrow-right" aria-hidden="true"></i></a>
    </aside>
  </section>
  <section className="about-uwcds-governance" aria-labelledby="about-governance-title">
    <div className="about-uwcds-section-heading">
      <p className="about-uwcds-section-kicker">प्रशासनिक ढाँचा</p>
      <h2 id="about-governance-title">समिति का संचालन और मार्गदर्शन</h2>
      <p>महासभा और प्रबंध कार्यकारिणी में पदाधिकारियों की भूमिकाएँ इस प्रकार निर्धारित हैं।</p>
    </div>
    <div className="about-uwcds-structure-grid">
      <article className="about-uwcds-structure-card">
        <div className="about-uwcds-structure-heading">
          <span><i className="fa-solid fa-people-group" aria-hidden="true"></i></span>
          <div>
            <h3>महासभा</h3>
            <p>नीतिगत मार्गदर्शन एवं व्यापक समन्वय</p>
          </div>
        </div>
        <ol className="about-uwcds-members">
          <li>
            <div><strong>मुख्य सचिव, उत्तराखण्ड शासन</strong><span>अध्यक्ष</span></div>
          </li>
          <li>
            <div><strong>अपर मुख्य सचिव / प्रमुख सचिव / सचिव, महिला सशक्तिकरण एवं बाल विकास विभाग</strong><span>उपाध्यक्ष</span></div>
          </li>
          <li>
            <div><strong>वित्त विभाग के अपर मुख्य सचिव / प्रमुख सचिव / सचिव</strong><span>सदस्य</span></div>
          </li>
          <li>
            <div><strong>उद्योग विभाग के अपर मुख्य सचिव / प्रमुख सचिव / सचिव</strong><span>सदस्य</span></div>
          </li>
          <li>
            <div><strong>स्वास्थ्य विभाग के अपर मुख्य सचिव / प्रमुख सचिव / सचिव</strong><span>सदस्य</span></div>
          </li>
          <li>
            <div><strong>समाज कल्याण विभाग के अपर मुख्य सचिव / प्रमुख सचिव / सचिव</strong><span>सदस्य</span></div>
          </li>
          <li>
            <div><strong>शिक्षा विभाग के अपर मुख्य सचिव / प्रमुख सचिव / सचिव</strong><span>सदस्य</span></div>
          </li>
          <li>
            <div><strong>ग्राम्य विकास विभाग के अपर मुख्य सचिव / प्रमुख सचिव / सचिव</strong><span>सदस्य</span></div>
          </li>
          <li>
            <div><strong>कार्मिक विभाग के अपर मुख्य सचिव / प्रमुख सचिव / सचिव</strong><span>सदस्य</span></div>
          </li>
          <li>
            <div><strong>निदेशक, महिला सशक्तिकरण एवं बाल विकास विभाग</strong><span>सदस्य एवं कार्यकारी सचिव</span></div>
          </li>
          <li>
            <div><strong>राज्य परियोजना अधिकारी, UWCDS</strong><span>सदस्य एवं सहायक कार्यकारी सचिव</span></div>
          </li>
        </ol>
      </article>
      <article className="about-uwcds-structure-card">
        <div className="about-uwcds-structure-heading">
          <span><i className="fa-solid fa-list-check" aria-hidden="true"></i></span>
          <div>
            <h3>प्रबंध कार्यकारिणी</h3>
            <p>प्रशासनिक संचालन एवं कार्यान्वयन</p>
          </div>
        </div>
        <ol className="about-uwcds-members">
          <li>
            <div><strong>प्रमुख सचिव / सचिव, महिला सशक्तिकरण एवं बाल विकास विभाग</strong><span>अध्यक्ष</span></div>
          </li>
          <li>
            <div><strong>निदेशक, महिला सशक्तिकरण एवं बाल विकास विभाग</strong><span>उपाध्यक्ष</span></div>
          </li>
          <li>
            <div><strong>वित्त विभाग द्वारा नामित अधिकारी (अपर सचिव से अन्यून)</strong><span>सदस्य</span></div>
          </li>
          <li>
            <div><strong>कार्मिक विभाग द्वारा नामित अधिकारी (अपर सचिव से अन्यून)</strong><span>सदस्य</span></div>
          </li>
          <li>
            <div><strong>संयुक्त सचिव / उप सचिव, महिला सशक्तिकरण एवं बाल विकास विभाग</strong><span>सदस्य</span></div>
          </li>
          <li>
            <div><strong>वित्त नियंत्रक, महिला सशक्तिकरण एवं बाल विकास विभाग</strong><span>सदस्य</span></div>
          </li>
          <li>
            <div><strong>राज्य परियोजना अधिकारी, UWCDS</strong><span>सदस्य एवं कार्यकारी सचिव</span></div>
          </li>
        </ol>
      </article>
    </div>
    <p className="about-uwcds-note"><i className="fa-solid fa-circle-info" aria-hidden="true"></i> यहाँ पदाधारित संरचना दी गई है; पदाधिकारियों के नाम समय-समय पर बदल सकते हैं।</p>
  </section>
</main> <footer className="reference-footer">
  <div className="reference-container reference-footer-inner">
    <a className="reference-footer-brand" href="/"><img src={imageUrl('p4.jpeg')} alt="" /><span><strong>UWCDS</strong><br />Uttarakhand Women & Child Development Society</span></a>
    <div className="reference-footer-links"><strong>महत्वपूर्ण लिंक</strong><a href="/">मुखपृष्ठ</a><a href="/#yojana">हमारी योजनाएँ</a></div>
    <div className="reference-footer-links"><strong>सहायता</strong><a href="/login">आवेदक लॉगिन</a><a href="/admin-login">Admin Login</a></div>
    <p className="reference-footer-motto">सशक्त नारी – समृद्ध उत्तराखंड</p>
  </div>
</footer> 
    </div>
  );
}
