// Project cover images (SVG, matched to each project). Replace with real screenshots when you have them.
const BAR = (url) => (
  <>
    <rect width="320" height="200" fill="#120d09" />
    <rect width="320" height="18" fill="#1b130d" />
    <circle cx="11" cy="9" r="2.6" fill="#c0392b" /><circle cx="21" cy="9" r="2.6" fill="#d9a46b" /><circle cx="31" cy="9" r="2.6" fill="#8a6a48" />
    <rect x="48" y="4" width="170" height="10" rx="5" fill="#0e0906" stroke="#2e231a" />
    <text x="58" y="11.4" fontSize="6" fill="#a8937c" fontFamily="monospace">{url}</text>
  </>
);

// Service Management System (repair / service booking with User, Technician and Admin roles)
export const ShotService = () => (
  <div className="shot">
    <svg viewBox="0 0 320 200" role="img" aria-label="Service Management System: gear and wrench, service tickets with status, user technician admin roles">
      {BAR('fixifyprvtltd.vercel.app')}
      <circle cx="62" cy="86" r="30" fill="none" stroke="#d9a46b" strokeWidth="9" strokeDasharray="7 6.4" />
      <circle cx="62" cy="86" r="22" fill="#1f160f" stroke="#d9a46b" strokeWidth="2" />
      <circle cx="62" cy="86" r="8" fill="#d9a46b" />
      <g transform="rotate(-38 70 104)">
        <rect x="26" y="100" width="88" height="8" rx="4" fill="#e8d3b0" />
        <circle cx="118" cy="104" r="11" fill="none" stroke="#e8d3b0" strokeWidth="6" />
        <rect x="114" y="92" width="9" height="9" fill="#120d09" />
      </g>
      <text x="14" y="146" fontSize="9" fill="#efe3d0" fontWeight="700" fontFamily="monospace">Service Requests</text>
      <text x="14" y="157" fontSize="5.5" fill="#8a6a48" fontFamily="monospace">book · assign · track · close</text>
      {[['USER', 14], ['TECH', 50], ['ADMIN', 86]].map(([l, x]) => (
        <g key={l}><rect x={x} y="166" width={l === 'ADMIN' ? 32 : 30} height="13" rx="6.5" fill="none" stroke="#d9a46b" /><text x={x + (l === 'ADMIN' ? 16 : 15)} y="175" fontSize="5.5" fill="#d9a46b" textAnchor="middle" fontFamily="monospace">{l}</text></g>
      ))}
      <text x="136" y="34" fontSize="8.5" fill="#efe3d0" fontWeight="700" fontFamily="monospace">Today’s tickets</text>
      {[['AC repair  #1042', 'Technician: Arun', 'ASSIGNED', '#d9a46b'], ['Laptop service  #1043', 'Waiting for review', 'PENDING', '#e8d3b0'], ['Network fix  #1039', 'Closed by admin', 'DONE', '#7fd6a0']].map(([a, b, s, c], i) => (
        <g key={a}>
          <rect x="136" y={42 + i * 38} width="172" height="32" rx="5" fill="#1f160f" stroke="#2e231a" />
          <circle cx="149" cy={58 + i * 38} r="5" fill={c} />
          <text x="160" y={55 + i * 38} fontSize="7" fill="#efe3d0" fontFamily="monospace">{a}</text>
          <text x="160" y={66 + i * 38} fontSize="5.5" fill="#a8937c" fontFamily="monospace">{b}</text>
          <rect x="262" y={52 + i * 38} width="40" height="13" rx="6.5" fill={c} />
          <text x="282" y={61 + i * 38} fontSize="5" fill="#14100c" textAnchor="middle" fontWeight="700" fontFamily="monospace">{s}</text>
        </g>
      ))}
      <rect x="136" y="162" width="172" height="5" rx="2.5" fill="#2e231a" /><rect x="136" y="162" width="118" height="5" rx="2.5" fill="#d9a46b" />
      <text x="136" y="180" fontSize="5.5" fill="#8a6a48" fontFamily="monospace">role-based access · JWT secured</text>
    </svg>
  </div>
);

// Public Complaint Portal (submit a complaint, track status, admin replies)
export const ShotComplaint = () => (
  <div className="shot">
    <svg viewBox="0 0 320 200" role="img" aria-label="Public Complaint Portal: megaphone, complaint form, status tracker from submitted to resolved">
      {BAR('complaintportal-mu.vercel.app')}
      <path d="M30 84 L74 64 L74 118 L30 100 Z" fill="#d9a46b" />
      <rect x="20" y="84" width="12" height="16" rx="3" fill="#e8d3b0" />
      <rect x="40" y="100" width="10" height="20" rx="3" fill="#e8d3b0" transform="rotate(14 45 108)" />
      <path d="M82 80 q11 13 0 26" fill="none" stroke="#e8d3b0" strokeWidth="3" strokeLinecap="round" />
      <path d="M92 72 q19 21 0 42" fill="none" stroke="#e8d3b0" strokeWidth="3" strokeLinecap="round" opacity=".6" />
      <text x="14" y="146" fontSize="9" fill="#efe3d0" fontWeight="700" fontFamily="monospace">Raise a complaint</text>
      <text x="14" y="157" fontSize="5.5" fill="#8a6a48" fontFamily="monospace">submit · track · get a reply</text>
      <rect x="14" y="166" width="62" height="13" rx="6.5" fill="#d9a46b" /><text x="45" y="175" fontSize="5.5" fill="#14100c" textAnchor="middle" fontWeight="700" fontFamily="monospace">SUBMIT NOW</text>
      <rect x="124" y="28" width="184" height="72" rx="6" fill="#1f160f" stroke="#2e231a" />
      <rect x="134" y="36" width="90" height="6" rx="3" fill="#efe3d0" />
      <rect x="134" y="48" width="164" height="12" rx="3" fill="#120d09" stroke="#2e231a" />
      <rect x="134" y="64" width="164" height="22" rx="3" fill="#120d09" stroke="#2e231a" />
      <rect x="140" y="70" width="110" height="3.5" rx="1.7" fill="#4a3626" /><rect x="140" y="77" width="78" height="3.5" rx="1.7" fill="#4a3626" />
      <rect x="258" y="88" width="40" height="9" rx="4.5" fill="#d9a46b" />
      <text x="124" y="116" fontSize="8" fill="#efe3d0" fontWeight="700" fontFamily="monospace">Complaint #2481</text>
      <line x1="146" y1="136" x2="286" y2="136" stroke="#2e231a" strokeWidth="2" /><line x1="146" y1="136" x2="216" y2="136" stroke="#d9a46b" strokeWidth="2" />
      {[['SUBMITTED', 146, true], ['IN REVIEW', 216, true], ['RESOLVED', 286, false]].map(([l, x, on]) => (
        <g key={l}><circle cx={x} cy="136" r="6" fill={on ? '#d9a46b' : '#120d09'} stroke="#d9a46b" strokeWidth="1.5" /><text x={x} y="154" fontSize="5.2" fill={on ? '#efe3d0' : '#8a6a48'} textAnchor="middle" fontFamily="monospace">{l}</text></g>
      ))}
      <rect x="124" y="164" width="184" height="22" rx="5" fill="#1f160f" stroke="#2e231a" />
      <circle cx="137" cy="175" r="4" fill="#7fd6a0" />
      <text x="148" y="173" fontSize="6.5" fill="#efe3d0" fontFamily="monospace">Admin replied · 2h ago</text>
      <text x="148" y="181" fontSize="5" fill="#8a6a48" fontFamily="monospace">role-based authentication</text>
    </svg>
  </div>
);
