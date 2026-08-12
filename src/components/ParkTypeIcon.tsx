interface ParkTypeIconProps {
  parkType: string;
  className?: string;
}

// İBB verisinde fotoğraf alanı olmadığı için otopark türüne göre küçük,
// bağımlılıksız bir betimleme ikonu üretiyoruz (KAPALI / AÇIK / YOL ÜSTÜ).
export function ParkTypeIcon({ parkType, className }: ParkTypeIconProps) {
  const type = parkType?.toUpperCase() ?? "";

  if (type.includes("KAPALI")) {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden>
        <rect x="4" y="14" width="40" height="30" rx="3" fill="currentColor" opacity="0.14" />
        <path d="M4 22 L24 6 L44 22" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" fill="none" />
        <rect x="10" y="24" width="10" height="10" rx="1.5" stroke="currentColor" strokeWidth="2" />
        <rect x="28" y="24" width="10" height="10" rx="1.5" stroke="currentColor" strokeWidth="2" />
      </svg>
    );
  }

  if (type.includes("YOL")) {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden>
        <path d="M14 6 L8 42" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M34 6 L40 42" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M22 12 L21 20" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M20 26 L19 34" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    );
  }

  // AÇIK OTOPARK ve diğer/bilinmeyen türler için varsayılan
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden>
      <rect x="5" y="10" width="38" height="30" rx="3" stroke="currentColor" strokeWidth="2" strokeDasharray="4 3" />
      <path d="M18 32 V16 H25 A6 6 0 0 1 25 28 H18" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" fill="none" />
    </svg>
  );
}
