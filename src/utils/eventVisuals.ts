import type { RaceEvent } from '@shared/types';
import { sfx } from './sound';

export interface EventVisual {
  tag: string;
  bannerCls: string;
  badgeCls: string;
  stageGlowCls: string;
  barCls: string;
  tickerCls: string;
  confettiColors?: string[];
}

export function getEventVisual(kind: RaceEvent['kind'], message = ''): EventVisual {
  if (kind === 'FINAL_MINUTE') {
    return {
      tag: '60 GIÂY CUỐI',
      bannerCls:
        'bg-gradient-to-r from-rose-600 via-red-600 to-amber-500 text-white border-indigo-950',
      badgeCls: 'bg-white text-rose-600',
      stageGlowCls: 'ring-8 ring-inset ring-rose-500/75 bg-rose-500/15',
      barCls: 'bg-amber-300',
      tickerCls: 'bg-rose-600 border-amber-300 text-white',
      confettiColors: ['#F43F5E', '#FACC15', '#FFFFFF'],
    };
  }

  if (kind === 'STADIUM_EVENT') {
    return {
      tag: 'SỰ KIỆN TOÀN SÂN',
      bannerCls:
        'bg-gradient-to-r from-sky-400 via-cyan-300 to-amber-300 text-slate-950 border-indigo-950',
      badgeCls: 'bg-indigo-950 text-amber-300',
      stageGlowCls: 'ring-8 ring-inset ring-sky-400/75 bg-sky-400/15',
      barCls: 'bg-indigo-950',
      tickerCls: 'bg-sky-400 border-sky-800 text-slate-950',
      confettiColors: ['#38BDF8', '#FACC15', '#34D399'],
    };
  }

  if (kind === 'SWAP') {
    return {
      tag: 'ĐỊA CHẤN HOÁN ĐỔI',
      bannerCls:
        'bg-gradient-to-r from-amber-300 via-yellow-300 to-orange-400 text-slate-950 border-indigo-950',
      badgeCls: 'bg-indigo-950 text-amber-300',
      stageGlowCls: 'ring-8 ring-inset ring-amber-400/70 bg-amber-400/15',
      barCls: 'bg-indigo-950',
      tickerCls: 'bg-amber-300 border-amber-600 text-slate-950',
      confettiColors: ['#FACC15', '#FB923C', '#4338CA'],
    };
  }

  if (kind === 'NEW_LEADER') {
    return {
      tag: 'TÂN VƯƠNG MỚI',
      bannerCls:
        'bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 text-slate-950 border-indigo-950',
      badgeCls: 'bg-indigo-950 text-amber-300',
      stageGlowCls: 'ring-8 ring-inset ring-amber-300/75 bg-amber-300/15',
      barCls: 'bg-indigo-950',
      tickerCls: 'bg-amber-300 border-amber-600 text-slate-950',
      confettiColors: ['#FACC15', '#FDE047', '#FFFFFF'],
    };
  }

  if (kind === 'BOMB_EXPLODE') {
    return {
      tag: 'BOM PHÁT NỔ',
      bannerCls:
        'bg-gradient-to-r from-rose-600 to-orange-600 text-white border-indigo-950',
      badgeCls: 'bg-amber-300 text-slate-950',
      stageGlowCls: 'ring-8 ring-inset ring-rose-500/80 bg-rose-600/20',
      barCls: 'bg-amber-300',
      tickerCls: 'bg-rose-500/35 border-rose-400 text-white',
    };
  }

  if (kind === 'BOMB_DEFUSE') {
    return {
      tag: 'GỠ BOM PHẢN CÔNG',
      bannerCls:
        'bg-gradient-to-r from-emerald-400 to-teal-400 text-slate-950 border-indigo-950',
      badgeCls: 'bg-indigo-950 text-emerald-300',
      stageGlowCls: 'ring-8 ring-inset ring-emerald-400/65 bg-emerald-400/10',
      barCls: 'bg-indigo-950',
      tickerCls: 'bg-emerald-400/25 border-emerald-400 text-white',
    };
  }

  if (kind === 'STEAL') {
    return {
      tag: 'TRỘM 25% ĐIỂM',
      bannerCls:
        'bg-gradient-to-r from-teal-400 to-emerald-400 text-slate-950 border-indigo-950',
      badgeCls: 'bg-indigo-950 text-teal-300',
      stageGlowCls: 'ring-8 ring-inset ring-teal-400/70 bg-teal-400/15',
      barCls: 'bg-indigo-950',
      tickerCls: 'bg-teal-400 border-teal-800 text-slate-950',
    };
  }

  if (kind === 'MULTIPLY') {
    return {
      tag: 'NHÂN ĐIỂM',
      bannerCls:
        'bg-gradient-to-r from-violet-500 to-indigo-600 text-white border-indigo-950',
      badgeCls: 'bg-amber-300 text-slate-950',
      stageGlowCls: 'ring-8 ring-inset ring-violet-400/70 bg-violet-500/15',
      barCls: 'bg-amber-300',
      tickerCls: 'bg-amber-300 border-amber-600 text-slate-950',
    };
  }

  if (kind === 'HAZARD') {
    return {
      tag: 'SÉT ĐÁNH -20%',
      bannerCls:
        'bg-gradient-to-r from-slate-800 via-indigo-950 to-rose-700 text-white border-amber-400',
      badgeCls: 'bg-amber-400 text-slate-950',
      stageGlowCls: 'ring-8 ring-inset ring-amber-400/70 bg-rose-600/15',
      barCls: 'bg-amber-400',
      tickerCls: 'bg-rose-500/35 border-rose-400 text-white',
    };
  }

  if (kind === 'FEVER' || message.toUpperCase().includes('FEVER')) {
    return {
      tag: 'FEVER +25',
      bannerCls:
        'bg-gradient-to-r from-orange-500 via-amber-500 to-rose-500 text-white border-indigo-950',
      badgeCls: 'bg-white text-orange-600',
      stageGlowCls: 'ring-8 ring-inset ring-orange-400/75 bg-orange-500/15',
      barCls: 'bg-amber-200',
      tickerCls: 'bg-orange-500/35 border-orange-400 text-white',
    };
  }

  if (kind === 'ICE') {
    return {
      tag: 'ĐẠN BĂNG 8s',
      bannerCls: 'bg-gradient-to-r from-sky-500 to-blue-600 text-white border-indigo-950',
      badgeCls: 'bg-white text-sky-700',
      stageGlowCls: 'ring-8 ring-inset ring-sky-400/70 bg-sky-500/15',
      barCls: 'bg-sky-200',
      tickerCls: 'bg-white/10 border-sky-400 text-white',
    };
  }

  if (kind === 'BOMB_PLANT') {
    return {
      tag: 'GẮN BOM 12s',
      bannerCls: 'bg-gradient-to-r from-rose-600 to-red-700 text-white border-indigo-950',
      badgeCls: 'bg-amber-300 text-slate-950',
      stageGlowCls: 'ring-8 ring-inset ring-rose-500/75 bg-rose-600/15',
      barCls: 'bg-amber-300',
      tickerCls: 'bg-white/10 border-rose-400 text-white',
    };
  }

  if (kind === 'ROCKET') {
    return {
      tag: 'TÊN LỬA +150',
      bannerCls: 'bg-gradient-to-r from-orange-500 to-amber-500 text-white border-indigo-950',
      badgeCls: 'bg-indigo-950 text-amber-300',
      stageGlowCls: 'ring-8 ring-inset ring-orange-400/65 bg-orange-400/10',
      barCls: 'bg-amber-200',
      tickerCls: 'bg-white/10 border-orange-400 text-white',
    };
  }

  return {
    tag: kind === 'MILESTONE' ? 'CỘT MỐC' : 'DIỄN BIẾN',
    bannerCls: 'bg-amber-300 text-slate-950 border-indigo-950',
    badgeCls: 'bg-indigo-950 text-amber-300',
    stageGlowCls: 'ring-8 ring-inset ring-amber-300/60 bg-amber-300/10',
    barCls: 'bg-indigo-950',
    tickerCls: 'bg-white/10 border-white/40 text-white',
  };
}

export function playEventSound(kind: RaceEvent['kind']): void {
  if (kind === 'ROCKET') sfx.playRocket();
  else if (kind === 'ICE') sfx.playIce();
  else if (kind === 'BOMB_EXPLODE') sfx.playBombExplode();
  else if (kind === 'SWAP') sfx.playSwap();
  else if (kind === 'FINAL_MINUTE') sfx.playFinalMinute();
  else if (kind === 'STADIUM_EVENT') sfx.playStadiumEvent();
  else if (kind === 'NEW_LEADER') sfx.playNewLeader();
  else if (kind === 'STEAL') sfx.playSteal();
  else if (kind === 'MULTIPLY' || kind === 'FEVER') sfx.playMultiply();
  else if (kind === 'HAZARD' || kind === 'BOMB_PLANT') sfx.playHazard();
}
