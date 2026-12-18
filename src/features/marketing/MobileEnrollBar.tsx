'use client';

export function MobileEnrollBar({ visible, onClick, label = 'Join the live course' }: { visible: boolean; onClick: () => void; label?: string }) {
  return <div className={`mobile-enroll-bar${visible ? ' is-visible' : ''}`} aria-hidden={!visible}>
    <span>6 live sessions <i aria-hidden="true">&bull;</i> Beginner friendly</span>
    <button type="button" onClick={onClick} tabIndex={visible ? 0 : -1}>{label} <span aria-hidden="true">&#8599;</span></button>
  </div>;
}
