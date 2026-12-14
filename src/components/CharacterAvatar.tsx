import { RACER_AVATARS } from '@shared/constants';

interface CharacterAvatarProps {
  avatarId: number;
  className?: string;
}

function CharacterArtwork({ id }: { id: number }) {
  switch (id) {
    // 0: Cáo Lửa (Orange Fox)
    case 0:
      return (
        <g>
          <polygon points="15,28 22,6 34,20" fill="#EA580C" stroke="#1E1B4B" strokeWidth="2.5" strokeLinejoin="round" />
          <polygon points="49,28 42,6 30,20" fill="#EA580C" stroke="#1E1B4B" strokeWidth="2.5" strokeLinejoin="round" />
          <polygon points="18,24 23,11 30,20" fill="#FED7AA" />
          <polygon points="46,24 41,11 34,20" fill="#FED7AA" />
          <rect x="13" y="18" width="38" height="36" rx="16" fill="#F97316" stroke="#1E1B4B" strokeWidth="2.5" />
          <path d="M14 40 Q32 32 50 40 Q48 53 32 53 Q16 53 14 40Z" fill="#FFF7ED" />
          <circle cx="24" cy="33" r="3" fill="#1E1B4B" />
          <circle cx="40" cy="33" r="3" fill="#1E1B4B" />
          <circle cx="25" cy="32" r="1" fill="#FFFFFF" />
          <circle cx="41" cy="32" r="1" fill="#FFFFFF" />
          <ellipse cx="32" cy="40" rx="3.2" ry="2.2" fill="#1E1B4B" />
          <circle cx="19" cy="39" r="3" fill="#FB7185" opacity="0.55" />
          <circle cx="45" cy="39" r="3" fill="#FB7185" opacity="0.55" />
        </g>
      );

    // 1: Mèo Ninja (Shadow Ninja Cat)
    case 1:
      return (
        <g>
          <polygon points="15,26 19,8 30,19" fill="#312E81" stroke="#0F172A" strokeWidth="2.5" strokeLinejoin="round" />
          <polygon points="49,26 45,8 34,19" fill="#312E81" stroke="#0F172A" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="13" y="17" width="38" height="37" rx="15" fill="#312E81" stroke="#0F172A" strokeWidth="2.5" />
          <rect x="14" y="21" width="36" height="6" fill="#EF4444" />
          <path d="M50 22 L58 17 L55 25 Z" fill="#EF4444" stroke="#0F172A" strokeWidth="1.8" strokeLinejoin="round" />
          <rect x="18" y="29" width="28" height="12" rx="6" fill="#FDE68A" />
          <circle cx="25" cy="35" r="2.8" fill="#0F172A" />
          <circle cx="39" cy="35" r="2.8" fill="#0F172A" />
          <circle cx="26" cy="34" r="1" fill="#FFFFFF" />
          <circle cx="40" cy="34" r="1" fill="#FFFFFF" />
        </g>
      );

    // 2: Gấu Trúc (Panda)
    case 2:
      return (
        <g>
          <circle cx="18" cy="17" r="7.5" fill="#1E293B" stroke="#0F172A" strokeWidth="2.2" />
          <circle cx="46" cy="17" r="7.5" fill="#1E293B" stroke="#0F172A" strokeWidth="2.2" />
          <rect x="13" y="17" width="38" height="37" rx="17" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.5" />
          <ellipse cx="24" cy="33" rx="5.5" ry="6.5" transform="rotate(-15 24 33)" fill="#1E293B" />
          <ellipse cx="40" cy="33" rx="5.5" ry="6.5" transform="rotate(15 40 33)" fill="#1E293B" />
          <circle cx="24.5" cy="32.5" r="2.3" fill="#FFFFFF" />
          <circle cx="39.5" cy="32.5" r="2.3" fill="#FFFFFF" />
          <circle cx="24.5" cy="32.5" r="1" fill="#0F172A" />
          <circle cx="39.5" cy="32.5" r="1" fill="#0F172A" />
          <ellipse cx="32" cy="40" rx="3.2" ry="2.2" fill="#0F172A" />
          <path d="M29 44 Q32 47 35 44" fill="none" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" />
          <circle cx="18" cy="41" r="3" fill="#FDA4AF" />
          <circle cx="46" cy="41" r="3" fill="#FDA4AF" />
        </g>
      );

    // 3: Ếch Vui Vẻ (Happy Froggy)
    case 3:
      return (
        <g>
          <circle cx="22" cy="18" r="8" fill="#84CC16" stroke="#1E1B4B" strokeWidth="2.5" />
          <circle cx="42" cy="18" r="8" fill="#84CC16" stroke="#1E1B4B" strokeWidth="2.5" />
          <rect x="12" y="21" width="40" height="33" rx="16" fill="#84CC16" stroke="#1E1B4B" strokeWidth="2.5" />
          <ellipse cx="32" cy="44" rx="13" ry="8" fill="#ECFCCB" />
          <circle cx="22" cy="18" r="4.5" fill="#FFFFFF" />
          <circle cx="42" cy="18" r="4.5" fill="#FFFFFF" />
          <circle cx="22" cy="18" r="2.3" fill="#1E1B4B" />
          <circle cx="42" cy="18" r="2.3" fill="#1E1B4B" />
          <circle cx="18" cy="34" r="3.5" fill="#FB7185" opacity="0.65" />
          <circle cx="46" cy="34" r="3.5" fill="#FB7185" opacity="0.65" />
          <path d="M24 35 Q32 41 40 35" fill="none" stroke="#1E1B4B" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      );

    // 4: Kỳ Lân (Unicorn)
    case 4:
      return (
        <g>
          <polygon points="32,3 27,20 37,20" fill="#FACC15" stroke="#1E1B4B" strokeWidth="2.2" strokeLinejoin="round" />
          <polygon points="15,24 20,10 27,20" fill="#F9A8D4" stroke="#1E1B4B" strokeWidth="2.2" strokeLinejoin="round" />
          <polygon points="49,24 44,10 37,20" fill="#F9A8D4" stroke="#1E1B4B" strokeWidth="2.2" strokeLinejoin="round" />
          <rect x="13" y="18" width="38" height="36" rx="17" fill="#FFF1F2" stroke="#1E1B4B" strokeWidth="2.5" />
          <path d="M22 18 Q32 13 42 18 Q39 24 32 23 Q25 24 22 18Z" fill="#EC4899" />
          <ellipse cx="32" cy="44" rx="12" ry="7.5" fill="#FBCFE8" />
          <circle cx="24" cy="33" r="2.8" fill="#1E1B4B" />
          <circle cx="40" cy="33" r="2.8" fill="#1E1B4B" />
          <circle cx="25" cy="32" r="1" fill="#FFFFFF" />
          <circle cx="41" cy="32" r="1" fill="#FFFFFF" />
          <circle cx="27" cy="43" r="1.3" fill="#BE185D" />
          <circle cx="37" cy="43" r="1.3" fill="#BE185D" />
        </g>
      );

    // 5: Rồng Con (Baby Dragon)
    case 5:
      return (
        <g>
          <polygon points="18,20 14,7 25,16" fill="#FBBF24" stroke="#1E1B4B" strokeWidth="2.2" strokeLinejoin="round" />
          <polygon points="46,20 50,7 39,16" fill="#FBBF24" stroke="#1E1B4B" strokeWidth="2.2" strokeLinejoin="round" />
          <rect x="13" y="17" width="38" height="37" rx="16" fill="#10B981" stroke="#1E1B4B" strokeWidth="2.5" />
          <path d="M18 41 Q32 36 46 41 Q45 53 32 53 Q19 53 18 41Z" fill="#A7F3D0" />
          <circle cx="24" cy="31" r="3" fill="#1E1B4B" />
          <circle cx="40" cy="31" r="3" fill="#1E1B4B" />
          <circle cx="25" cy="30" r="1.1" fill="#FFFFFF" />
          <circle cx="41" cy="30" r="1.1" fill="#FFFFFF" />
          <circle cx="28" cy="41" r="1.5" fill="#065F46" />
          <circle cx="36" cy="41" r="1.5" fill="#065F46" />
          <path d="M26 47 Q32 50 38 47" fill="none" stroke="#065F46" strokeWidth="2" strokeLinecap="round" />
        </g>
      );

    // 6: Phi Hành Gia (Astronaut)
    case 6:
      return (
        <g>
          <line x1="32" y1="6" x2="32" y2="14" stroke="#1E1B4B" strokeWidth="2.5" />
          <circle cx="32" cy="6" r="3.2" fill="#FACC15" stroke="#1E1B4B" strokeWidth="2" />
          <rect x="11" y="14" width="42" height="40" rx="18" fill="#F8FAFC" stroke="#1E1B4B" strokeWidth="2.5" />
          <rect x="16" y="21" width="32" height="24" rx="11" fill="#0284C7" stroke="#1E1B4B" strokeWidth="2.2" />
          <path d="M20 26 Q26 23 30 26" fill="none" stroke="#BAE6FD" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="25" cy="34" r="2.5" fill="#FDE047" />
          <circle cx="39" cy="34" r="2.5" fill="#FDE047" />
          <path d="M29 38 Q32 41 35 38" fill="none" stroke="#FDE047" strokeWidth="2" strokeLinecap="round" />
        </g>
      );

    // 7: Robot Bo (Retro Robot)
    case 7:
      return (
        <g>
          <line x1="32" y1="7" x2="32" y2="15" stroke="#1E1B4B" strokeWidth="2.5" />
          <circle cx="32" cy="7" r="3.5" fill="#EF4444" stroke="#1E1B4B" strokeWidth="2" />
          <rect x="8" y="27" width="6" height="14" rx="3" fill="#64748B" stroke="#1E1B4B" strokeWidth="2" />
          <rect x="50" y="27" width="6" height="14" rx="3" fill="#64748B" stroke="#1E1B4B" strokeWidth="2" />
          <rect x="13" y="15" width="38" height="38" rx="11" fill="#38BDF8" stroke="#1E1B4B" strokeWidth="2.5" />
          <rect x="18" y="23" width="28" height="14" rx="6" fill="#0F172A" />
          <circle cx="25" cy="30" r="3.2" fill="#FACC15" />
          <circle cx="39" cy="30" r="3.2" fill="#FACC15" />
          <rect x="22" y="42" width="20" height="5" rx="2.5" fill="#E0F2FE" stroke="#1E1B4B" strokeWidth="1.5" />
        </g>
      );

    // 8: Vua Sư Tử (Lion King)
    case 8:
      return (
        <g>
          <circle cx="32" cy="34" r="21" fill="#EA580C" stroke="#1E1B4B" strokeWidth="2.5" />
          <polygon points="22,15 26,6 32,12 38,6 42,15" fill="#FACC15" stroke="#1E1B4B" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="32" cy="35" r="15" fill="#FBBF24" stroke="#1E1B4B" strokeWidth="2.2" />
          <circle cx="26" cy="33" r="2.6" fill="#1E1B4B" />
          <circle cx="38" cy="33" r="2.6" fill="#1E1B4B" />
          <polygon points="29,38 35,38 32,42" fill="#7C2D12" />
          <path d="M27 44 Q32 47 37 44" fill="none" stroke="#7C2D12" strokeWidth="2" strokeLinecap="round" />
        </g>
      );

    // 9: Cánh Cụt (Penguin)
    case 9:
      return (
        <g>
          <rect x="13" y="14" width="38" height="40" rx="19" fill="#1E3A8A" stroke="#0F172A" strokeWidth="2.5" />
          <path d="M18 32 Q18 22 32 22 Q46 22 46 32 Q46 51 32 51 Q18 51 18 32Z" fill="#FFFFFF" />
          <path d="M15 22 Q32 10 49 22 L49 18 Q32 7 15 18Z" fill="#F43F5E" />
          <circle cx="25" cy="32" r="2.7" fill="#0F172A" />
          <circle cx="39" cy="32" r="2.7" fill="#0F172A" />
          <polygon points="27,37 37,37 32,43" fill="#F97316" stroke="#0F172A" strokeWidth="1.5" strokeLinejoin="round" />
          <circle cx="21" cy="37" r="2.6" fill="#FDA4AF" />
          <circle cx="43" cy="37" r="2.6" fill="#FDA4AF" />
        </g>
      );

    // 10: Ong Mật (Buzzy Bee)
    case 10:
      return (
        <g>
          <ellipse cx="14" cy="24" rx="7" ry="10" transform="rotate(-25 14 24)" fill="#E0F2FE" stroke="#1E1B4B" strokeWidth="2" />
          <ellipse cx="50" cy="24" rx="7" ry="10" transform="rotate(25 50 24)" fill="#E0F2FE" stroke="#1E1B4B" strokeWidth="2" />
          <path d="M25 16 Q21 8 18 9" fill="none" stroke="#1E1B4B" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M39 16 Q43 8 46 9" fill="none" stroke="#1E1B4B" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="18" cy="9" r="2.5" fill="#1E1B4B" />
          <circle cx="46" cy="9" r="2.5" fill="#1E1B4B" />
          <rect x="14" y="16" width="36" height="38" rx="18" fill="#FACC15" stroke="#1E1B4B" strokeWidth="2.5" />
          <rect x="16" y="40" width="32" height="5" fill="#1E1B4B" />
          <rect x="20" y="47" width="24" height="4" fill="#1E1B4B" />
          <circle cx="25" cy="30" r="2.8" fill="#1E1B4B" />
          <circle cx="39" cy="30" r="2.8" fill="#1E1B4B" />
          <path d="M28 34 Q32 37 36 34" fill="none" stroke="#1E1B4B" strokeWidth="2" strokeLinecap="round" />
          <circle cx="20" cy="33" r="2.8" fill="#FB7185" opacity="0.65" />
          <circle cx="44" cy="33" r="2.8" fill="#FB7185" opacity="0.65" />
        </g>
      );

    // 11: Cá Mập (Sharky)
    case 11:
      return (
        <g>
          <polygon points="32,4 24,18 40,18" fill="#0284C7" stroke="#1E1B4B" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="12" y="16" width="40" height="38" rx="18" fill="#0EA5E9" stroke="#1E1B4B" strokeWidth="2.5" />
          <path d="M15 39 Q32 33 49 39 Q46 53 32 53 Q18 53 15 39Z" fill="#F0F9FF" />
          <circle cx="23" cy="29" r="2.8" fill="#1E1B4B" />
          <circle cx="41" cy="29" r="2.8" fill="#1E1B4B" />
          <path d="M22 41 L26 45 L30 41 L34 45 L38 41 L42 45" fill="none" stroke="#1E1B4B" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );

    // 12: Bạch Tuộc (Octopus)
    case 12:
      return (
        <g>
          <circle cx="18" cy="49" r="5.5" fill="#F43F5E" stroke="#1E1B4B" strokeWidth="2.2" />
          <circle cx="27" cy="51" r="5.5" fill="#F43F5E" stroke="#1E1B4B" strokeWidth="2.2" />
          <circle cx="37" cy="51" r="5.5" fill="#F43F5E" stroke="#1E1B4B" strokeWidth="2.2" />
          <circle cx="46" cy="49" r="5.5" fill="#F43F5E" stroke="#1E1B4B" strokeWidth="2.2" />
          <rect x="13" y="13" width="38" height="36" rx="18" fill="#FB7185" stroke="#1E1B4B" strokeWidth="2.5" />
          <circle cx="24" cy="30" r="3" fill="#1E1B4B" />
          <circle cx="40" cy="30" r="3" fill="#1E1B4B" />
          <circle cx="25" cy="29" r="1" fill="#FFFFFF" />
          <circle cx="41" cy="29" r="1" fill="#FFFFFF" />
          <ellipse cx="32" cy="37" rx="3.5" ry="2.5" fill="#881337" />
          <circle cx="20" cy="20" r="2" fill="#FECDD3" />
          <circle cx="26" cy="18" r="1.5" fill="#FECDD3" />
        </g>
      );

    // 13: Ma Cute (Cute Ghost)
    case 13:
      return (
        <g>
          <path
            d="M15 51 L15 30 A17 17 0 0 1 49 30 L49 51 L42 46 L35 51 L29 46 L22 51 Z"
            fill="#F5F3FF"
            stroke="#1E1B4B"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <circle cx="25" cy="31" r="3.2" fill="#1E1B4B" />
          <path d="M36 31 Q40 28 43 31" fill="none" stroke="#1E1B4B" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="21" cy="37" r="3" fill="#C4B5FD" />
          <circle cx="43" cy="37" r="3" fill="#C4B5FD" />
          <path d="M29 37 Q32 41 35 37" fill="none" stroke="#1E1B4B" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      );

    // 14: Trà Sữa (Boba Cup)
    case 14:
      return (
        <g>
          <polygon points="36,5 42,5 38,18 33,18" fill="#10B981" stroke="#1E1B4B" strokeWidth="2" strokeLinejoin="round" />
          <polygon points="16,18 48,18 44,53 20,53" fill="#FDE68A" stroke="#1E1B4B" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="13" y="14" width="38" height="6" rx="3" fill="#FFFFFF" stroke="#1E1B4B" strokeWidth="2.2" />
          <circle cx="25" cy="46" r="2.8" fill="#451A03" />
          <circle cx="32" cy="48" r="2.8" fill="#451A03" />
          <circle cx="39" cy="46" r="2.8" fill="#451A03" />
          <circle cx="25" cy="31" r="2.6" fill="#1E1B4B" />
          <circle cx="39" cy="31" r="2.6" fill="#1E1B4B" />
          <path d="M29 35 Q32 38 35 35" fill="none" stroke="#1E1B4B" strokeWidth="2" strokeLinecap="round" />
          <circle cx="21" cy="35" r="2.5" fill="#FB7185" opacity="0.6" />
          <circle cx="43" cy="35" r="2.5" fill="#FB7185" opacity="0.6" />
        </g>
      );

    // 15: Phù Thủy (Wizard)
    case 15:
      return (
        <g>
          <circle cx="32" cy="37" r="16" fill="#7C3AED" stroke="#1E1B4B" strokeWidth="2.5" />
          <polygon points="18,24 34,4 46,24" fill="#4C1D95" stroke="#1E1B4B" strokeWidth="2.5" strokeLinejoin="round" />
          <ellipse cx="32" cy="24" rx="22" ry="4.5" fill="#5B21B6" stroke="#1E1B4B" strokeWidth="2.2" />
          <rect x="23" y="18" width="18" height="4" fill="#FACC15" />
          <circle cx="26" cy="36" r="3" fill="#FDE047" />
          <circle cx="38" cy="36" r="3" fill="#FDE047" />
          <path d="M28 43 Q32 46 36 43" fill="none" stroke="#EDE9FE" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      );

    // 16: Thỏ Hồng (Pink Bunny)
    case 16:
      return (
        <g>
          <ellipse cx="23" cy="14" rx="5.5" ry="12" fill="#F9A8D4" stroke="#1E1B4B" strokeWidth="2.4" />
          <ellipse cx="41" cy="14" rx="5.5" ry="12" fill="#F9A8D4" stroke="#1E1B4B" strokeWidth="2.4" />
          <ellipse cx="23" cy="14" rx="2.5" ry="7.5" fill="#FDF2F8" />
          <ellipse cx="41" cy="14" rx="2.5" ry="7.5" fill="#FDF2F8" />
          <rect x="13" y="20" width="38" height="34" rx="17" fill="#FBCFE8" stroke="#1E1B4B" strokeWidth="2.5" />
          <circle cx="24" cy="35" r="2.8" fill="#1E1B4B" />
          <circle cx="40" cy="35" r="2.8" fill="#1E1B4B" />
          <circle cx="25" cy="34" r="1" fill="#FFFFFF" />
          <circle cx="41" cy="34" r="1" fill="#FFFFFF" />
          <polygon points="29,40 35,40 32,44" fill="#EC4899" />
          <circle cx="18" cy="40" r="3" fill="#F472B6" opacity="0.6" />
          <circle cx="46" cy="40" r="3" fill="#F472B6" opacity="0.6" />
        </g>
      );

    // 17: Cún Shiba (Shiba Inu)
    case 17:
      return (
        <g>
          <polygon points="14,26 18,8 30,19" fill="#EA580C" stroke="#1E1B4B" strokeWidth="2.4" strokeLinejoin="round" />
          <polygon points="50,26 46,8 34,19" fill="#EA580C" stroke="#1E1B4B" strokeWidth="2.4" strokeLinejoin="round" />
          <rect x="13" y="18" width="38" height="36" rx="16" fill="#F59E0B" stroke="#1E1B4B" strokeWidth="2.5" />
          <path d="M15 39 Q23 33 32 37 Q41 33 49 39 Q47 53 32 53 Q17 53 15 39Z" fill="#FFFBEB" />
          <ellipse cx="24" cy="28" rx="3" ry="1.8" fill="#FFFBEB" />
          <ellipse cx="40" cy="28" rx="3" ry="1.8" fill="#FFFBEB" />
          <circle cx="24" cy="34" r="2.8" fill="#1E1B4B" />
          <circle cx="40" cy="34" r="2.8" fill="#1E1B4B" />
          <ellipse cx="32" cy="40" rx="3.2" ry="2.2" fill="#1E1B4B" />
          <path d="M29 45 Q32 51 35 45 Z" fill="#FB7185" stroke="#1E1B4B" strokeWidth="1.5" />
        </g>
      );

    // 18: Mèo Mướp (Tabby Cat)
    case 18:
      return (
        <g>
          <polygon points="15,27 18,9 30,19" fill="#FBBF24" stroke="#1E1B4B" strokeWidth="2.4" strokeLinejoin="round" />
          <polygon points="49,27 46,9 34,19" fill="#FBBF24" stroke="#1E1B4B" strokeWidth="2.4" strokeLinejoin="round" />
          <rect x="13" y="18" width="38" height="36" rx="16" fill="#FDE68A" stroke="#1E1B4B" strokeWidth="2.5" />
          <line x1="27" y1="20" x2="27" y2="26" stroke="#B45309" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="32" y1="19" x2="32" y2="27" stroke="#B45309" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="37" y1="20" x2="37" y2="26" stroke="#B45309" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="24" cy="35" r="2.8" fill="#1E1B4B" />
          <circle cx="40" cy="35" r="2.8" fill="#1E1B4B" />
          <polygon points="30,39 34,39 32,42" fill="#F43F5E" />
          <line x1="11" y1="36" x2="18" y2="37" stroke="#78350F" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="11" y1="41" x2="18" y2="40" stroke="#78350F" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="53" y1="36" x2="46" y2="37" stroke="#78350F" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="53" y1="41" x2="46" y2="40" stroke="#78350F" strokeWidth="1.8" strokeLinecap="round" />
        </g>
      );

    // 19: Gấu Nâu (Teddy Bear)
    case 19:
      return (
        <g>
          <circle cx="17" cy="18" r="7.5" fill="#92400E" stroke="#1E1B4B" strokeWidth="2.4" />
          <circle cx="47" cy="18" r="7.5" fill="#92400E" stroke="#1E1B4B" strokeWidth="2.4" />
          <circle cx="17" cy="18" r="3.5" fill="#FDE68A" />
          <circle cx="47" cy="18" r="3.5" fill="#FDE68A" />
          <rect x="13" y="17" width="38" height="37" rx="17" fill="#B45309" stroke="#1E1B4B" strokeWidth="2.5" />
          <ellipse cx="32" cy="41" rx="11" ry="8" fill="#FDE68A" />
          <circle cx="24" cy="31" r="2.8" fill="#1E1B4B" />
          <circle cx="40" cy="31" r="2.8" fill="#1E1B4B" />
          <ellipse cx="32" cy="38" rx="3.4" ry="2.4" fill="#451A03" />
          <path d="M28 43 Q32 46 36 43" fill="none" stroke="#451A03" strokeWidth="2" strokeLinecap="round" />
        </g>
      );

    // 20: Khỉ Con (Monkey)
    case 20:
      return (
        <g>
          <circle cx="12" cy="34" r="6.5" fill="#FDBA74" stroke="#1E1B4B" strokeWidth="2.3" />
          <circle cx="52" cy="34" r="6.5" fill="#FDBA74" stroke="#1E1B4B" strokeWidth="2.3" />
          <rect x="14" y="16" width="36" height="38" rx="17" fill="#9A3412" stroke="#1E1B4B" strokeWidth="2.5" />
          <ellipse cx="25" cy="29" rx="7" ry="7.5" fill="#FED7AA" />
          <ellipse cx="39" cy="29" rx="7" ry="7.5" fill="#FED7AA" />
          <ellipse cx="32" cy="41" rx="14" ry="10" fill="#FED7AA" />
          <circle cx="25" cy="29" r="2.7" fill="#1E1B4B" />
          <circle cx="39" cy="29" r="2.7" fill="#1E1B4B" />
          <path d="M25 41 Q32 47 39 41" fill="none" stroke="#7C2D12" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      );

    // 21: Hổ Vằn (Tiger Cub)
    case 21:
      return (
        <g>
          <circle cx="17" cy="18" r="7" fill="#F97316" stroke="#1E1B4B" strokeWidth="2.4" />
          <circle cx="47" cy="18" r="7" fill="#F97316" stroke="#1E1B4B" strokeWidth="2.4" />
          <rect x="13" y="17" width="38" height="37" rx="16" fill="#FB923C" stroke="#1E1B4B" strokeWidth="2.5" />
          <path d="M27 18 L32 25 L37 18" fill="none" stroke="#1E1B4B" strokeWidth="2.5" strokeLinejoin="round" />
          <line x1="14" y1="30" x2="20" y2="31" stroke="#1E1B4B" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="50" y1="30" x2="44" y2="31" stroke="#1E1B4B" strokeWidth="2.5" strokeLinecap="round" />
          <ellipse cx="32" cy="42" rx="11" ry="8" fill="#FFF7ED" />
          <circle cx="24" cy="33" r="2.8" fill="#1E1B4B" />
          <circle cx="40" cy="33" r="2.8" fill="#1E1B4B" />
          <polygon points="29,39 35,39 32,43" fill="#EA580C" stroke="#1E1B4B" strokeWidth="1.4" />
        </g>
      );

    // 22: Cú Mèo (Wise Owl)
    case 22:
      return (
        <g>
          <polygon points="15,24 14,10 26,18" fill="#4338CA" stroke="#1E1B4B" strokeWidth="2.2" strokeLinejoin="round" />
          <polygon points="49,24 50,10 38,18" fill="#4338CA" stroke="#1E1B4B" strokeWidth="2.2" strokeLinejoin="round" />
          <rect x="13" y="16" width="38" height="38" rx="18" fill="#4F46E5" stroke="#1E1B4B" strokeWidth="2.5" />
          <circle cx="24" cy="32" r="8" fill="#FFFFFF" stroke="#FACC15" strokeWidth="2.5" />
          <circle cx="40" cy="32" r="8" fill="#FFFFFF" stroke="#FACC15" strokeWidth="2.5" />
          <circle cx="24" cy="32" r="3" fill="#1E1B4B" />
          <circle cx="40" cy="32" r="3" fill="#1E1B4B" />
          <polygon points="29,39 35,39 32,45" fill="#F59E0B" stroke="#1E1B4B" strokeWidth="1.6" strokeLinejoin="round" />
        </g>
      );

    // 23: Khủng Long (Dino Rex)
    case 23:
      return (
        <g>
          <polygon points="25,16 30,6 35,16" fill="#F97316" stroke="#1E1B4B" strokeWidth="2" strokeLinejoin="round" />
          <polygon points="35,17 42,9 44,20" fill="#F97316" stroke="#1E1B4B" strokeWidth="2" strokeLinejoin="round" />
          <rect x="13" y="16" width="38" height="38" rx="16" fill="#22C55E" stroke="#1E1B4B" strokeWidth="2.5" />
          <path d="M16 40 Q32 34 48 40 Q46 53 32 53 Q18 53 16 40Z" fill="#DCFCE7" />
          <circle cx="24" cy="29" r="3" fill="#1E1B4B" />
          <circle cx="40" cy="29" r="3" fill="#1E1B4B" />
          <circle cx="25" cy="28" r="1" fill="#FFFFFF" />
          <circle cx="41" cy="28" r="1" fill="#FFFFFF" />
          <path d="M23 41 Q32 48 41 41" fill="none" stroke="#1E1B4B" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      );

    // 24: Người Ngoài Hành Tinh (3-eyed Alien)
    case 24:
      return (
        <g>
          <line x1="23" y1="16" x2="19" y2="7" stroke="#1E1B4B" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="41" y1="16" x2="45" y2="7" stroke="#1E1B4B" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="19" cy="7" r="3" fill="#34D399" stroke="#1E1B4B" strokeWidth="2" />
          <circle cx="45" cy="7" r="3" fill="#34D399" stroke="#1E1B4B" strokeWidth="2" />
          <rect x="13" y="16" width="38" height="37" rx="17" fill="#34D399" stroke="#1E1B4B" strokeWidth="2.5" />
          <circle cx="21" cy="32" r="4" fill="#FFFFFF" stroke="#1E1B4B" strokeWidth="1.8" />
          <circle cx="32" cy="26" r="4" fill="#FFFFFF" stroke="#1E1B4B" strokeWidth="1.8" />
          <circle cx="43" cy="32" r="4" fill="#FFFFFF" stroke="#1E1B4B" strokeWidth="1.8" />
          <circle cx="21" cy="32" r="1.8" fill="#1E1B4B" />
          <circle cx="32" cy="26" r="1.8" fill="#1E1B4B" />
          <circle cx="43" cy="32" r="1.8" fill="#1E1B4B" />
          <path d="M26 42 Q32 46 38 42" fill="none" stroke="#065F46" strokeWidth="2.3" strokeLinecap="round" />
        </g>
      );

    // 25: Hiệp Sĩ (Knight)
    case 25:
      return (
        <g>
          <path d="M24 14 Q32 2 42 12 Q38 18 28 17 Z" fill="#EF4444" stroke="#1E1B4B" strokeWidth="2.2" />
          <rect x="13" y="16" width="38" height="38" rx="15" fill="#94A3B8" stroke="#1E1B4B" strokeWidth="2.5" />
          <rect x="18" y="26" width="28" height="12" rx="5" fill="#0F172A" stroke="#1E1B4B" strokeWidth="2" />
          <circle cx="25" cy="32" r="2.6" fill="#38BDF8" />
          <circle cx="39" cy="32" r="2.6" fill="#38BDF8" />
          <line x1="25" y1="44" x2="25" y2="49" stroke="#475569" strokeWidth="2" strokeLinecap="round" />
          <line x1="32" y1="44" x2="32" y2="49" stroke="#475569" strokeWidth="2" strokeLinecap="round" />
          <line x1="39" y1="44" x2="39" y2="49" stroke="#475569" strokeWidth="2" strokeLinecap="round" />
        </g>
      );

    // 26: Hải Tặc (Pirate)
    case 26:
      return (
        <g>
          <rect x="13" y="18" width="38" height="36" rx="16" fill="#FDE68A" stroke="#1E1B4B" strokeWidth="2.5" />
          <path d="M12 24 Q32 10 52 24 L50 16 Q32 6 14 16 Z" fill="#DC2626" stroke="#1E1B4B" strokeWidth="2.2" />
          <circle cx="32" cy="16" r="3" fill="#FFFFFF" />
          <line x1="15" y1="27" x2="49" y2="35" stroke="#1E1B4B" strokeWidth="2.5" />
          <circle cx="24" cy="32" r="5" fill="#0F172A" />
          <circle cx="40" cy="34" r="2.8" fill="#1E1B4B" />
          <path d="M27 44 Q32 48 38 43" fill="none" stroke="#1E1B4B" strokeWidth="2.3" strokeLinecap="round" />
        </g>
      );

    // 27: Vịt Vàng (Ducky)
    case 27:
      return (
        <g>
          <path d="M25 14 Q32 6 38 14" fill="none" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
          <rect x="13" y="16" width="38" height="38" rx="18" fill="#FACC15" stroke="#1E1B4B" strokeWidth="2.5" />
          <circle cx="24" cy="31" r="2.8" fill="#1E1B4B" />
          <circle cx="40" cy="31" r="2.8" fill="#1E1B4B" />
          <ellipse cx="32" cy="40" rx="9" ry="5" fill="#F97316" stroke="#1E1B4B" strokeWidth="2" />
          <circle cx="19" cy="36" r="3" fill="#FB7185" opacity="0.55" />
          <circle cx="45" cy="36" r="3" fill="#FB7185" opacity="0.55" />
        </g>
      );

    // 28: Cà Rốt (Carrot Buddy)
    case 28:
      return (
        <g>
          <ellipse cx="26" cy="12" rx="4" ry="8" transform="rotate(-18 26 12)" fill="#22C55E" stroke="#1E1B4B" strokeWidth="2" />
          <ellipse cx="32" cy="10" rx="4" ry="8" fill="#16A34A" stroke="#1E1B4B" strokeWidth="2" />
          <ellipse cx="38" cy="12" rx="4" ry="8" transform="rotate(18 38 12)" fill="#22C55E" stroke="#1E1B4B" strokeWidth="2" />
          <path d="M16 20 Q32 15 48 20 L40 52 Q32 56 24 52 Z" fill="#F97316" stroke="#1E1B4B" strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="26" cy="32" r="2.7" fill="#1E1B4B" />
          <circle cx="38" cy="32" r="2.7" fill="#1E1B4B" />
          <path d="M28 38 Q32 42 36 38" fill="none" stroke="#1E1B4B" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      );

    // 29: Dâu Tây (Strawberry)
    case 29:
      return (
        <g>
          <path d="M16 20 Q32 13 48 20 L44 47 Q32 56 20 47 Z" fill="#F43F5E" stroke="#1E1B4B" strokeWidth="2.5" strokeLinejoin="round" />
          <polygon points="19,18 26,11 32,17 38,11 45,18 39,23 25,23" fill="#22C55E" stroke="#1E1B4B" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="21" cy="29" r="1.4" fill="#FDE047" />
          <circle cx="43" cy="29" r="1.4" fill="#FDE047" />
          <circle cx="23" cy="43" r="1.4" fill="#FDE047" />
          <circle cx="41" cy="43" r="1.4" fill="#FDE047" />
          <circle cx="26" cy="34" r="2.7" fill="#1E1B4B" />
          <circle cx="38" cy="34" r="2.7" fill="#1E1B4B" />
          <path d="M29 39 Q32 42 35 39" fill="none" stroke="#1E1B4B" strokeWidth="2.1" strokeLinecap="round" />
        </g>
      );

    // 30: Bánh Donut (Frosted Donut)
    case 30:
      return (
        <g>
          <circle cx="32" cy="32" r="21" fill="#F59E0B" stroke="#1E1B4B" strokeWidth="2.5" />
          <path d="M12 29 A20 20 0 0 1 52 29 Q47 34 42 30 Q36 36 30 30 Q22 35 12 29 Z" fill="#F472B6" stroke="#1E1B4B" strokeWidth="1.8" />
          <circle cx="32" cy="34" r="6" fill="#FCE7F3" stroke="#1E1B4B" strokeWidth="2.2" />
          <rect x="21" y="18" width="5" height="2.4" rx="1.2" transform="rotate(25 21 18)" fill="#FACC15" />
          <rect x="38" y="17" width="5" height="2.4" rx="1.2" transform="rotate(-20 38 17)" fill="#38BDF8" />
          <circle cx="22" cy="27" r="2.4" fill="#1E1B4B" />
          <circle cx="42" cy="27" r="2.4" fill="#1E1B4B" />
        </g>
      );

    // 31: Ngôi Sao (Cool Star)
    case 31:
      return (
        <g>
          <polygon
            points="32,5 39,21 56,23 43,35 47,53 32,44 17,53 21,35 8,23 25,21"
            fill="#FACC15"
            stroke="#1E1B4B"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <rect x="19" y="25" width="11" height="7" rx="2.5" fill="#0F172A" />
          <rect x="34" y="25" width="11" height="7" rx="2.5" fill="#0F172A" />
          <line x1="30" y1="28" x2="34" y2="28" stroke="#0F172A" strokeWidth="2.5" />
          <path d="M27 37 Q32 41 37 37" fill="none" stroke="#1E1B4B" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      );

    // 32: Chuột Hamster
    case 32:
      return (
        <g>
          <circle cx="17" cy="18" r="6.5" fill="#FDBA74" stroke="#1E1B4B" strokeWidth="2.3" />
          <circle cx="47" cy="18" r="6.5" fill="#FDBA74" stroke="#1E1B4B" strokeWidth="2.3" />
          <rect x="12" y="18" width="40" height="36" rx="18" fill="#FED7AA" stroke="#1E1B4B" strokeWidth="2.5" />
          <ellipse cx="32" cy="43" rx="14" ry="9" fill="#FFFBEB" />
          <circle cx="19" cy="39" r="5" fill="#FB7185" opacity="0.55" />
          <circle cx="45" cy="39" r="5" fill="#FB7185" opacity="0.55" />
          <circle cx="24" cy="31" r="2.8" fill="#1E1B4B" />
          <circle cx="40" cy="31" r="2.8" fill="#1E1B4B" />
          <ellipse cx="32" cy="37" rx="2.5" ry="1.8" fill="#F43F5E" />
          <path d="M29 41 Q32 44 35 41" fill="none" stroke="#1E1B4B" strokeWidth="2" strokeLinecap="round" />
        </g>
      );

    // 33: Gấu Koala
    case 33:
      return (
        <g>
          <circle cx="13" cy="24" r="9.5" fill="#94A3B8" stroke="#1E1B4B" strokeWidth="2.4" />
          <circle cx="51" cy="24" r="9.5" fill="#94A3B8" stroke="#1E1B4B" strokeWidth="2.4" />
          <circle cx="13" cy="24" r="5" fill="#F8FAFC" />
          <circle cx="51" cy="24" r="5" fill="#F8FAFC" />
          <rect x="15" y="16" width="34" height="38" rx="17" fill="#CBD5E1" stroke="#1E1B4B" strokeWidth="2.5" />
          <circle cx="24" cy="32" r="2.6" fill="#1E1B4B" />
          <circle cx="40" cy="32" r="2.6" fill="#1E1B4B" />
          <ellipse cx="32" cy="36" rx="4.5" ry="6" fill="#334155" stroke="#1E1B4B" strokeWidth="1.6" />
          <circle cx="21" cy="38" r="2.8" fill="#FDA4AF" opacity="0.7" />
          <circle cx="43" cy="38" r="2.8" fill="#FDA4AF" opacity="0.7" />
        </g>
      );

    // 34: Hươu Cao Cổ
    case 34:
      return (
        <g>
          <line x1="25" y1="16" x2="22" y2="7" stroke="#92400E" strokeWidth="3" strokeLinecap="round" />
          <line x1="39" y1="16" x2="42" y2="7" stroke="#92400E" strokeWidth="3" strokeLinecap="round" />
          <circle cx="22" cy="7" r="3" fill="#92400E" />
          <circle cx="42" cy="7" r="3" fill="#92400E" />
          <polygon points="14,22 21,15 24,24" fill="#FBBF24" stroke="#1E1B4B" strokeWidth="2" strokeLinejoin="round" />
          <polygon points="50,22 43,15 40,24" fill="#FBBF24" stroke="#1E1B4B" strokeWidth="2" strokeLinejoin="round" />
          <rect x="15" y="15" width="34" height="39" rx="16" fill="#FCD34D" stroke="#1E1B4B" strokeWidth="2.5" />
          <circle cx="23" cy="23" r="3" fill="#B45309" opacity="0.65" />
          <circle cx="42" cy="27" r="2.5" fill="#B45309" opacity="0.65" />
          <ellipse cx="32" cy="43" rx="12" ry="8" fill="#FEF3C7" />
          <circle cx="25" cy="31" r="2.7" fill="#1E1B4B" />
          <circle cx="39" cy="31" r="2.7" fill="#1E1B4B" />
          <circle cx="28" cy="41" r="1.4" fill="#78350F" />
          <circle cx="36" cy="41" r="1.4" fill="#78350F" />
        </g>
      );

    // 35: Voi Con
    case 35:
      return (
        <g>
          <ellipse cx="12" cy="31" rx="8" ry="13" fill="#93C5FD" stroke="#1E1B4B" strokeWidth="2.4" />
          <ellipse cx="52" cy="31" rx="8" ry="13" fill="#93C5FD" stroke="#1E1B4B" strokeWidth="2.4" />
          <ellipse cx="12" cy="32" rx="4" ry="8" fill="#FBCFE8" />
          <ellipse cx="52" cy="32" rx="4" ry="8" fill="#FBCFE8" />
          <rect x="15" y="16" width="34" height="37" rx="17" fill="#BFDBFE" stroke="#1E1B4B" strokeWidth="2.5" />
          <circle cx="25" cy="30" r="2.8" fill="#1E1B4B" />
          <circle cx="39" cy="30" r="2.8" fill="#1E1B4B" />
          <path d="M29 36 L29 47 Q29 52 35 51 Q38 50 37 47" fill="none" stroke="#1E1B4B" strokeWidth="5.5" strokeLinecap="round" />
          <path d="M29 36 L29 47 Q29 52 35 51 Q38 50 37 47" fill="none" stroke="#93C5FD" strokeWidth="2.8" strokeLinecap="round" />
        </g>
      );

    // 36: Bò Sữa
    case 36:
      return (
        <g>
          <polygon points="18,16 14,7 24,13" fill="#FDE68A" stroke="#1E1B4B" strokeWidth="2.2" strokeLinejoin="round" />
          <polygon points="46,16 50,7 40,13" fill="#FDE68A" stroke="#1E1B4B" strokeWidth="2.2" strokeLinejoin="round" />
          <rect x="13" y="15" width="38" height="39" rx="17" fill="#FFFFFF" stroke="#1E1B4B" strokeWidth="2.5" />
          <path d="M14 21 Q25 18 24 29 Q16 31 14 26 Z" fill="#1E293B" />
          <circle cx="43" cy="24" r="5" fill="#1E293B" />
          <circle cx="25" cy="31" r="2.8" fill="#1E1B4B" />
          <circle cx="39" cy="31" r="2.8" fill="#1E1B4B" />
          <ellipse cx="32" cy="43" rx="13" ry="8" fill="#FBCFE8" stroke="#1E1B4B" strokeWidth="2" />
          <circle cx="27" cy="42" r="1.8" fill="#BE185D" />
          <circle cx="37" cy="42" r="1.8" fill="#BE185D" />
        </g>
      );

    // 37: Heo Hồng
    case 37:
      return (
        <g>
          <polygon points="14,25 17,9 29,18" fill="#F472B6" stroke="#1E1B4B" strokeWidth="2.3" strokeLinejoin="round" />
          <polygon points="50,25 47,9 35,18" fill="#F472B6" stroke="#1E1B4B" strokeWidth="2.3" strokeLinejoin="round" />
          <rect x="13" y="17" width="38" height="37" rx="18" fill="#F9A8D4" stroke="#1E1B4B" strokeWidth="2.5" />
          <circle cx="24" cy="30" r="2.8" fill="#1E1B4B" />
          <circle cx="40" cy="30" r="2.8" fill="#1E1B4B" />
          <ellipse cx="32" cy="40" rx="9.5" ry="6.5" fill="#F472B6" stroke="#1E1B4B" strokeWidth="2" />
          <circle cx="28.5" cy="40" r="1.8" fill="#831843" />
          <circle cx="35.5" cy="40" r="1.8" fill="#831843" />
        </g>
      );

    // 38: Gà Con
    case 38:
      return (
        <g>
          <path d="M26 16 Q29 7 33 13 Q36 7 39 16 Z" fill="#EF4444" stroke="#1E1B4B" strokeWidth="2" strokeLinejoin="round" />
          <rect x="13" y="16" width="38" height="38" rx="19" fill="#FDE047" stroke="#1E1B4B" strokeWidth="2.5" />
          <circle cx="24" cy="31" r="2.8" fill="#1E1B4B" />
          <circle cx="40" cy="31" r="2.8" fill="#1E1B4B" />
          <polygon points="27,36 37,36 32,43" fill="#F97316" stroke="#1E1B4B" strokeWidth="1.8" strokeLinejoin="round" />
          <circle cx="19" cy="36" r="3" fill="#FB7185" opacity="0.6" />
          <circle cx="45" cy="36" r="3" fill="#FB7185" opacity="0.6" />
        </g>
      );

    // 39: Cua Đỏ
    case 39:
      return (
        <g>
          <circle cx="15" cy="17" r="7" fill="#EF4444" stroke="#1E1B4B" strokeWidth="2.3" />
          <circle cx="49" cy="17" r="7" fill="#EF4444" stroke="#1E1B4B" strokeWidth="2.3" />
          <polygon points="12,13 18,17 14,20" fill="#FFE4E6" />
          <polygon points="52,13 46,17 50,20" fill="#FFE4E6" />
          <ellipse cx="32" cy="36" rx="20" ry="16" fill="#F43F5E" stroke="#1E1B4B" strokeWidth="2.5" />
          <circle cx="25" cy="32" r="2.8" fill="#1E1B4B" />
          <circle cx="39" cy="32" r="2.8" fill="#1E1B4B" />
          <path d="M26 41 Q32 45 38 41" fill="none" stroke="#1E1B4B" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      );

    // 40: Rùa Xanh
    case 40:
      return (
        <g>
          <rect x="13" y="16" width="38" height="38" rx="18" fill="#4ADE80" stroke="#1E1B4B" strokeWidth="2.5" />
          <path d="M14 40 Q32 34 50 40 Q48 53 32 53 Q16 53 14 40 Z" fill="#FEF08A" />
          <circle cx="24" cy="30" r="3" fill="#1E1B4B" />
          <circle cx="40" cy="30" r="3" fill="#1E1B4B" />
          <circle cx="25" cy="29" r="1" fill="#FFFFFF" />
          <circle cx="41" cy="29" r="1" fill="#FFFFFF" />
          <path d="M27 37 Q32 41 37 37" fill="none" stroke="#1E1B4B" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      );

    // 41: Nhím Xù
    case 41:
      return (
        <g>
          <polygon points="10,32 16,16 25,18 32,7 39,18 48,16 54,32" fill="#78350F" stroke="#1E1B4B" strokeWidth="2.4" strokeLinejoin="round" />
          <rect x="14" y="19" width="36" height="34" rx="16" fill="#FDE68A" stroke="#1E1B4B" strokeWidth="2.5" />
          <circle cx="24" cy="34" r="2.8" fill="#1E1B4B" />
          <circle cx="40" cy="34" r="2.8" fill="#1E1B4B" />
          <ellipse cx="32" cy="40" rx="3.2" ry="2.2" fill="#451A03" />
          <circle cx="19" cy="39" r="2.8" fill="#FB7185" opacity="0.55" />
          <circle cx="45" cy="39" r="2.8" fill="#FB7185" opacity="0.55" />
        </g>
      );

    // 42: Lạc Đà (Alpaca)
    case 42:
      return (
        <g>
          <ellipse cx="22" cy="14" rx="4.5" ry="10" fill="#FFFFFF" stroke="#1E1B4B" strokeWidth="2.3" />
          <ellipse cx="42" cy="14" rx="4.5" ry="10" fill="#FFFFFF" stroke="#1E1B4B" strokeWidth="2.3" />
          <rect x="15" y="16" width="34" height="38" rx="16" fill="#FFFDF7" stroke="#1E1B4B" strokeWidth="2.5" />
          <rect x="16" y="45" width="32" height="7" rx="3" fill="#A855F7" />
          <circle cx="25" cy="31" r="2.8" fill="#1E1B4B" />
          <circle cx="39" cy="31" r="2.8" fill="#1E1B4B" />
          <path d="M29 37 L32 40 L35 37" fill="none" stroke="#1E1B4B" strokeWidth="2" strokeLinecap="round" />
          <circle cx="20" cy="36" r="2.8" fill="#F472B6" opacity="0.6" />
          <circle cx="44" cy="36" r="2.8" fill="#F472B6" opacity="0.6" />
        </g>
      );

    // 43: Hồng Hạc (Flamingo)
    case 43:
      return (
        <g>
          <path d="M30 16 Q34 6 40 12" fill="none" stroke="#EC4899" strokeWidth="3.5" strokeLinecap="round" />
          <rect x="14" y="16" width="36" height="38" rx="18" fill="#F472B6" stroke="#1E1B4B" strokeWidth="2.5" />
          <circle cx="25" cy="30" r="2.7" fill="#1E1B4B" />
          <circle cx="39" cy="30" r="2.7" fill="#1E1B4B" />
          <path d="M27 37 Q32 34 37 37 L35 45 Q32 47 29 45 Z" fill="#1E293B" stroke="#1E1B4B" strokeWidth="1.5" />
        </g>
      );

    // 44: Dưa Hấu
    case 44:
      return (
        <g>
          <path d="M10 22 A22 22 0 0 0 54 22 Z" fill="#16A34A" stroke="#1E1B4B" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M14 22 A18 18 0 0 0 50 22 Z" fill="#F43F5E" />
          <circle cx="25" cy="28" r="2.4" fill="#1E1B4B" />
          <circle cx="39" cy="28" r="2.4" fill="#1E1B4B" />
          <path d="M29 33 Q32 36 35 33" fill="none" stroke="#1E1B4B" strokeWidth="2" strokeLinecap="round" />
          <circle cx="21" cy="34" r="1.4" fill="#1E1B4B" />
          <circle cx="43" cy="34" r="1.4" fill="#1E1B4B" />
        </g>
      );

    // 45: Bánh Pizza
    case 45:
      return (
        <g>
          <polygon points="32,52 12,14 52,14" fill="#FACC15" stroke="#1E1B4B" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="10" y="10" width="44" height="8" rx="4" fill="#EA580C" stroke="#1E1B4B" strokeWidth="2.3" />
          <circle cx="24" cy="26" r="3" fill="#DC2626" />
          <circle cx="39" cy="32" r="3" fill="#DC2626" />
          <circle cx="27" cy="29" r="2.4" fill="#1E1B4B" />
          <circle cx="37" cy="29" r="2.4" fill="#1E1B4B" />
          <path d="M29 35 Q32 38 35 35" fill="none" stroke="#1E1B4B" strokeWidth="2" strokeLinecap="round" />
        </g>
      );

    // 46: Kem Ốc Quế
    case 46:
      return (
        <g>
          <polygon points="21,32 43,32 32,55" fill="#F59E0B" stroke="#1E1B4B" strokeWidth="2.4" strokeLinejoin="round" />
          <circle cx="32" cy="23" r="14" fill="#F472B6" stroke="#1E1B4B" strokeWidth="2.5" />
          <circle cx="32" cy="8" r="4" fill="#EF4444" stroke="#1E1B4B" strokeWidth="2" />
          <circle cx="27" cy="23" r="2.5" fill="#1E1B4B" />
          <circle cx="37" cy="23" r="2.5" fill="#1E1B4B" />
          <path d="M29 28 Q32 31 35 28" fill="none" stroke="#1E1B4B" strokeWidth="2" strokeLinecap="round" />
        </g>
      );

    // 47: Bí Ngô
    case 47:
      return (
        <g>
          <rect x="29" y="8" width="6" height="10" rx="2" fill="#16A34A" stroke="#1E1B4B" strokeWidth="2" />
          <ellipse cx="32" cy="34" rx="21" ry="17" fill="#F97316" stroke="#1E1B4B" strokeWidth="2.5" />
          <ellipse cx="32" cy="34" rx="11" ry="17" fill="#FB923C" stroke="#1E1B4B" strokeWidth="1.8" />
          <polygon points="22,31 27,26 28,32" fill="#FEF08A" />
          <polygon points="42,31 37,26 36,32" fill="#FEF08A" />
          <path d="M22 40 L26 44 L30 40 L34 44 L38 40 L42 44" fill="none" stroke="#FEF08A" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );

    // 48: Người Tuyết
    case 48:
      return (
        <g>
          <rect x="20" y="6" width="24" height="11" rx="2" fill="#1E293B" stroke="#0F172A" strokeWidth="2" />
          <rect x="15" y="15" width="34" height="4" rx="2" fill="#1E293B" />
          <circle cx="32" cy="35" r="17" fill="#FFFFFF" stroke="#1E1B4B" strokeWidth="2.5" />
          <circle cx="26" cy="31" r="2.5" fill="#1E1B4B" />
          <circle cx="38" cy="31" r="2.5" fill="#1E1B4B" />
          <polygon points="31,35 43,37 31,39" fill="#F97316" stroke="#1E1B4B" strokeWidth="1.4" strokeLinejoin="round" />
          <rect x="20" y="47" width="24" height="6" rx="3" fill="#EF4444" stroke="#1E1B4B" strokeWidth="1.8" />
        </g>
      );

    // 49: Siêu Nhân
    default:
      return (
        <g>
          <rect x="13" y="14" width="38" height="39" rx="17" fill="#2563EB" stroke="#1E1B4B" strokeWidth="2.5" />
          <path d="M16 25 Q32 21 48 25 L46 35 Q32 32 18 35 Z" fill="#EF4444" stroke="#1E1B4B" strokeWidth="2" />
          <circle cx="25" cy="30" r="2.6" fill="#FFFFFF" />
          <circle cx="39" cy="30" r="2.6" fill="#FFFFFF" />
          <path d="M26 42 Q32 47 38 42" fill="none" stroke="#FDE047" strokeWidth="2.5" strokeLinecap="round" />
          <polygon points="32,16 34,20 38,20 35,23 36,27 32,25 28,27 29,23 26,20 30,20" fill="#FACC15" />
        </g>
      );
  }
}

export function CharacterAvatar({ avatarId, className = 'w-10 h-10' }: CharacterAvatarProps) {
  const safeId = Math.max(0, Math.min(RACER_AVATARS.length - 1, avatarId));
  const meta = RACER_AVATARS[safeId];

  return (
    <div
      style={{ backgroundColor: meta.bg }}
      className={`rounded-2xl border-2 border-indigo-950/80 shadow-xs flex items-center justify-center overflow-hidden shrink-0 ${className}`}
      title={meta.label}
    >
      <svg viewBox="0 0 64 60" className="w-[90%] h-[90%]">
        <CharacterArtwork id={safeId} />
      </svg>
    </div>
  );
}
