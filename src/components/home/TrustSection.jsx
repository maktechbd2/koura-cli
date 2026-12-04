import React, { memo } from 'react';
import { LANDING_CONTENT } from './landingContent';
import { TRUST_ITEMS } from './landingData';
import { BadgeCheck, House, ReceiptText, CalendarClock, ShieldCheck } from 'lucide-react';

const TRUST_ICONS = {
  experts: BadgeCheck,
  solutions: House,
  pricing: ReceiptText,
  scheduling: CalendarClock,
  satisfaction: ShieldCheck,
};

const TrustSection = memo(() => {
  return (
    <section id="why-choose-us" className="home-trust" aria-labelledby="home-trust-title">
      <div className="home-trust-inner">
        <div className="home-trust-heading">
          <span className="home-section-eyebrow">{LANDING_CONTENT.trust.eyebrow}</span>
          <h2 id="home-trust-title">{LANDING_CONTENT.trust.title}</h2>
        </div>

        <ol className="home-trust-grid">
          {TRUST_ITEMS.map((item) => {
            const Icon = TRUST_ICONS[item.id];
            return (
              <li key={item.id} className="home-trust-card">
                <div className="home-trust-card-top">
                  <span className="home-trust-icon">
                    <Icon size={24} strokeWidth={1.6} aria-hidden="true" />
                  </span>
                  <span className="home-trust-number" aria-hidden="true">
                    {item.number}
                  </span>
                </div>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
});

TrustSection.displayName = 'TrustSection';

export default TrustSection;
