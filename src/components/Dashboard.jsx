import React from 'react';
import { getBand } from '../../shared/airkind.js';
import { Button, Icon, IconTile } from './Ui.jsx';
import neighborhood from '../assets/neighborhood.webp';

export function AirCard({ city, air, onLocation, onDetails }) {
  const band = getBand(air.aqi, air.scale);
  return <section className={`air-card air-${band.tone}`} aria-label={`Air quality in ${city.name}`}>
    <div className="air-card-top"><button className="air-location" onClick={onLocation}><Icon name="location" size={17} /><span>{city.name}</span><Icon name="chevron" size={15} /></button><button className={`data-label ${air.isLive ? 'current' : ''}`} onClick={onDetails}><span />{air.isLive ? 'MODEL ESTIMATE' : 'DEMO DATA'}</button></div>
    <div className="air-reading">
      <div className="aqi-number">{air.aqi}<span>AQI</span></div>
      <div className="air-status"><span className={`status-pill ${band.tone}`}>{band.label}</span><span>{air.isLive ? 'City-level estimate' : <><Icon name="sun" size={14} />{air.temperature}°C · Winter day</>}</span></div>
      <Icon name="wind" size={91} strokeWidth={0.85} className="air-wind" />
    </div>
    <p className="air-advice">{band.elevated ? 'A little less outdoor exertion today.' : band.sensitive ? 'A little extra care for sensitive lungs.' : 'A little more room to enjoy your day.'}<button onClick={onDetails} aria-label="Understand this air-quality advice"><Icon name="info" size={14} /></button></p>
    <div className="aqi-scale" aria-hidden="true"><span className="scale-marker" style={{ left: `${Math.min(97, air.aqi / 5)}%` }} />{['good', 'fair', 'moderate', 'poor', 'very-poor', 'severe'].map((s, i) => <span key={s} className={s} style={{ flex: (air.scale === 'India AQI' ? [1, 1, 2, 2, 2, 2] : [1, 1, 1, 1, 2, 4])[i] }} />)}</div>
    <div className="scale-labels"><span>Good</span><span>{air.scale === 'India AQI' ? 'Severe' : 'Hazardous'}</span></div>
    <div className="air-card-bottom"><span>PM<sub>2.5</sub><strong>{air.pm25 == null ? '—' : Math.round(air.pm25)}</strong><span className="unit">µg/m³</span></span><button onClick={onDetails}>{air.scale}<Icon name="arrowUp" size={14} /></button></div>
  </section>;
}

export function PlanCard({ task, complete, onComplete, onDetails, wide = false }) {
  return <article className={`plan-card ${complete ? 'is-complete' : ''} ${wide ? 'plan-card-wide' : ''}`}>
    <div className="plan-card-top"><IconTile name={task.icon} tone={task.tone} /><span className="plan-category">{task.category}</span><span className="plan-time"><Icon name="sun" size={13} />{task.time}</span></div>
    <div className="plan-card-content"><button className="card-title-button" onClick={() => onDetails(task)}><h3>{task.title}</h3></button><p>{task.description}</p></div>
    <div className="plan-card-bottom"><button className="impact-link" onClick={() => onDetails(task)}><Icon name={task.co2 ? 'leaf' : 'wind'} size={15} /><span>{task.impact}</span><Icon name="right" size={13} /></button><button className={`complete-button ${complete ? 'checked' : ''}`} aria-label={`${complete ? 'Undo' : 'Complete'}: ${task.title}`} aria-pressed={complete} onClick={() => onComplete(task.id)}><Icon name="check" size={16} /></button></div>
    {wide && <button className="timeline-detail" onClick={() => onDetails(task)}>Why this helps <Icon name="arrow" size={14} /></button>}
  </article>;
}

export function Dashboard({ city, air, profile, plan, completed, onLocation, onAirDetails, onPersonalize, onComplete, onDetails, navigate, onFootprint }) {
  const potential = plan.reduce((sum, task) => sum + task.co2, 0);
  const count = plan.filter(t => completed.includes(t.id)).length;
  return <div className="page dashboard-page">
    <div className="page-heading dashboard-heading"><div><div className="eyebrow greeting"><span className="greeting-dash" />A LITTLE BETTER, EVERY DAY</div><h1>Breathe better. Live lighter.</h1><p>Small changes for your family. A little good for the air we share.</p></div><Button variant="secondary" icon="settings" onClick={onPersonalize}>Personalize my day</Button></div>
    <div className="hero-grid">
      <AirCard city={city} air={air} onLocation={onLocation} onDetails={onAirDetails} />
      <section className="daily-hero">
        <img src={neighborhood} alt="A leafy, walkable neighborhood with a cyclist and a warm apartment building" />
        <div className="hero-fade" />
        <div className="daily-hero-content"><span className="soft-pill"><Icon name="sparkles" size={13} /> LITTLE CHANGES. BIGGER PICTURE.</span><h2>Your everyday.<br />A little <em>greener.</em></h2><p>A clean-air plan that fits your life.<br />Not the other way around.</p><Button endIcon="arrow" onClick={() => navigate('plan')}>Find my small steps</Button><span className="hero-caption"><span className="tiny-sparkle">✧</span> Made for your kind of everyday</span></div>
      </section>
    </div>
    <section className="daily-steps-section" aria-labelledby="steps-title">
      <div className="section-heading"><div className="section-title-row"><h2 id="steps-title">Your next small steps</h2><span className="subtle-tag"><span />For your {profile.household === 'family' ? 'family' : 'household'}</span></div><button className="text-button" onClick={() => navigate('plan')}>See my daily plan<Icon name="arrow" size={15} /></button></div>
      <div className="daily-cards">{plan.map(task => <PlanCard key={task.id} task={task} complete={completed.includes(task.id)} onComplete={onComplete} onDetails={onDetails} />)}</div>
      <div className="steps-footnote"><span><Icon name="shield" size={13} />Thoughtful guidance, not medical advice.</span><span>{count === 0 ? 'A small start is still a start.' : `${count} of ${plan.length} small steps complete. You’re making room for better.`}</span></div>
    </section>
    <div className="bottom-grid">
      <section className="footprint-card"><div className="section-heading"><h2>Your little ripple effect</h2><button className="icon-button" onClick={onFootprint} aria-label="See impact calculations"><Icon name="arrowUp" size={19} /></button></div><div className="footprint-content"><div className="footprint-icon"><Icon name="leaf" size={34} strokeWidth={1.3} /><span /></div><div className="footprint-stat"><span className="metric-value">{potential.toFixed(1)}<span>kg</span></span><span>potential CO₂ avoided today</span></div><div className="footprint-divider" /><div className="progress-stat"><span className="metric-value">{count}<span>/ {plan.length}</span></span><span>little steps taken</span><div className="mini-progress">{plan.map(task => <span key={task.id} className={completed.includes(task.id) ? 'filled' : ''} />)}</div></div></div><p className="metric-note"><Icon name="info" size={12} />{potential ? 'If you make the commute swap. An estimate, not a measurement.' : 'Your routine already skips a solo car commute. No extra savings assumed.'}</p></section>
      <section className="community-teaser"><div className="community-teaser-copy"><span className="eyebrow">BETTER, TOGETHER</span><h2>Good habits are contagious.</h2><p>A kinder school run. A shared ride.<br />Cleaner air starts with all of us.</p><button className="text-button" onClick={() => navigate('community')}>Meet the community<Icon name="arrow" size={15} /></button></div><div className="community-art" aria-hidden="true"><div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="avatar-bubble bubble-one"><svg viewBox="0 0 54 54"><path d="M10 54c0-18 34-18 34 0" fill="#737e5b"/><ellipse cx="27" cy="25" rx="11" ry="13" fill="#d7a27d"/><path d="M15 23c-3-19 28-21 25 2l-5-10c-3 5-12 2-20 8" fill="#574b3e"/></svg></div><div className="avatar-bubble bubble-two"><svg viewBox="0 0 54 54"><path d="M7 54c1-19 40-19 40 0" fill="#c59167"/><ellipse cx="27" cy="26" rx="11" ry="13" fill="#e6ba94"/><path d="M16 28C4 5 38-4 42 20l-7-5-4 3-10-1-5 11" fill="#343e38"/></svg></div><div className="avatar-bubble bubble-three"><svg viewBox="0 0 54 54"><path d="M6 54c2-19 40-19 42 0" fill="#697f83"/><ellipse cx="27" cy="26" rx="10" ry="12" fill="#b37b5d"/><path d="M17 26c-7-24 26-25 22-3l-6-9-8 4-8 8" fill="#39453c"/></svg></div><div className="community-flower"><Icon name="sprout" size={26} strokeWidth={1.4} /></div><span className="art-star star-one">✧</span><span className="art-star star-two">✳</span></div></section>
    </div>
    <footer className="page-footer"><span><Icon name="leaf" size={13} />A little better, with every breath.</span><button onClick={onAirDetails}>About your air data<Icon name="arrowUp" size={12} /></button></footer>
  </div>;
}
