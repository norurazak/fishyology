"use client";

import React, { useRef, useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { createClient } from '@supabase/supabase-js';
import OnboardingModal, { type ProfileFields } from '@/components/OnboardingModal';
import { GameLanguageProvider, LanguageToggle, useGameLanguage } from '@/components/game/GameLanguage';
import CatchCardDialog from '@/components/game/CatchCardDialog';
import GameHub, { GameNav, GoogleMark, type HubAccount, type HubTab } from '@/components/game/GameHub';
import { avatarSrc } from '@/lib/avatars';
import { cloudinaryImage } from '@/lib/cloudinary';
import { GAME_LOGO, GAME_LOGO_WIDTHS } from '@/lib/game-logo';
import { ArrowRight, BookOpen, CircleHelp, MapPin, Maximize, Minimize, Star, X } from 'lucide-react';
import CoverMusic from '@/components/game/CoverMusic';
import { loadClick, playClick, startPlaySound, unlockSound } from '@/lib/game-sound';
import { ribbonFor } from '@/components/game/CatchCard';
import { rate, TIERS, TIER_COLORS } from '@/lib/catch-rating';
import { addGuestCatch, fetchCatchStats, type CatchStats } from '@/lib/fish-log';
import { createScene, type SceneMode } from '@/lib/game-scene';
import { DEEP_SEA, pickFish, readPlace, savePlace, type Place } from '@/lib/game-places';
import { DEFAULT_JIG_STYLE, JIG_STYLES, type JigStyle } from '@/lib/game-jigs';
import { createTechniqueReader, favour, SUITS_COLOR, SUITS_TEXT, TECHNIQUES, type Suits, type Technique } from '@/lib/game-technique';
import GameMap from '@/components/game/GameMap';
import { translate, TUTORIAL_MS, archetypeLabel, tideName, tideShort, moonLabel, difficultyText, type GameLang, type GameStringKey } from '@/lib/game-i18n';

// --- SUPABASE CLIENT INITIALIZATION ---
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
// Without the keys (a local checkout, a preview build) the game still runs in guest
// mode: no sign-in, no saved catches, and the leaderboard says it's offline.
// createClient throws on an empty URL, so it is only called when both are set.
const supabase = supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey) : null;
const SCORES_ONLINE = supabase !== null;

// A catch landed before signing in, held across the Google redirect (which reloads
// the page) so it can still be posted once the player is signed in with a profile.
const PENDING_CATCH_KEY = 'fishyology_pending_catch';

// --- GAME CONSTANTS ---
const MAX_LINE = 400;
const MAX_DEPTH = 300; // the deepest spot, which the fight's difficulty is measured against
const BASE_WIDTH = 360;
const BASE_HEIGHT = 640;
// The rod follows the pointer across this many pixels in the middle, however wide the
// game is, so a big screen is no easier or harder. The gauge above is the same width.
const STEER_WIDTH = 600;
const DIFF = 0.90;
const EASE = 2 - DIFF;
const BASE_REEL = 0.035;
const MIN_REEL = 0.012;
const HOOK_WINDOW_FRAMES = Math.round(120 * EASE);
const INSTANT_SNAP_CHANCE = 0.05 * DIFF;
const START_TENSION = 30 * DIFF;
const AUTO_ALIGN = 0.02;
// How far the rod can sit from the fish (on the -1 to 1 scale) before it costs tension.
// The cyan tablet is drawn exactly this wide, so anywhere on it is safe. Raise for easier.
const ALIGN_ZONE = 0.1;

const CURRENTS = [
  { name: 'Neap Tide (Light)', short: 'Neap', factor: 20, hex: '#3DDC97', color: 'text-emerald-400', bg: 'bg-emerald-500' },
  { name: 'Standard (Moderate)', short: 'Standard', factor: 60, hex: '#FFB020', color: 'text-amber-400', bg: 'bg-amber-500' },
  { name: 'Spring Tide (Strong)', short: 'Spring', factor: 100, hex: '#FF3B47', color: 'text-rose-500', bg: 'bg-rose-500' }
];

const JIGS = [
  { weight: 60, termVel: 0.0133, label: "0.8 m/s" },
  { weight: 100, termVel: 0.0167, label: "1.0 m/s" },
  { weight: 200, termVel: 0.0200, label: "1.2 m/s" },
  { weight: 300, termVel: 0.0250, label: "1.5 m/s" }
];

// --- TYPES ---
interface Current { name: string; short: string; factor: number; hex: string; color: string; bg: string; }
interface Jig { weight: number; termVel: number; label: string; }

interface Fish {
  name: string; archetype: string; tip: string;
  minDepth: number; maxDepth: number;
  pullStr: number; erratic: number; aggression: number; stamina: number;
  runFrames: number; weightMin: number; weightMax: number; color: string;
}

interface Encounter extends Fish {
  weightKg: number; weight: string; hookDepth: number;
  weightFactor: number; depthFactor: number;
  pull: number; reelRate: number; reelTensionMult: number;
  runPull: number; runFramesEff: number; runBudget: number; reRunChance: number;
  difficulty: number; stars: number;
}

type GameState = 'COVER' | 'MAP' | 'SETUP' | 'READY' | 'DROPPING' | 'BOTTOM' | 'FISH_ON' | 'FIGHTING' | 'CAUGHT' | 'SNAPPED' | 'ESCAPED';
type SpotKey = 'water' | 'depth' | 'line' | 'tide' | 'retrieve' | 'hookset' | 'tension' | 'align' | 'run';
type DemoMode = 'idle' | 'drop' | 'hookset' | 'fight' | 'run';

interface TutorialStep { eyebrow: string; title: string; body: string; spot: SpotKey; demo: DemoMode; techniques?: boolean; }

interface LeaderboardEntry {
  id: string;
  species: string;
  weight_kg: number;
  depth_m: number;
  caught_at?: string; // CHANGED: Updated to match your database schema
  profiles: {
    display_name: string;
    state: string;
    avatar_url: string;
  } | null;
}

interface TimeRemaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isEnded: boolean;
}

// --- TUTORIAL ---
const TUTORIAL_STEPS: TutorialStep[] = [
  { eyebrow: 'The drop', spot: 'water', demo: 'drop', title: 'Hold to lift, let go to sink', body: 'Tap the water to send the jig down. Holding lifts it, releasing lets it flutter back.' },
  { eyebrow: 'Technique', spot: 'water', demo: 'drop', techniques: true, title: 'Your rhythm picks the fish', body: 'Every jig can catch every fish, but the way you lift and drop it draws some more than others.' },
  { eyebrow: 'Depth', spot: 'depth', demo: 'drop', title: 'The ladder is the water column', body: 'Your jig rides this scale from the surface down to the seabed. Every fish has a band it lives in.' },
  { eyebrow: 'Line', spot: 'line', demo: 'drop', title: 'Line out runs ahead of depth', body: 'Current bows the line, so the spool always gives up more metres than you have gone down.' },
  { eyebrow: 'Conditions', spot: 'tide', demo: 'drop', title: 'The tide sets the tax', body: 'Heavier jigs cut through the current and hold their depth.' },
  { eyebrow: 'Retrieve', spot: 'retrieve', demo: 'drop', title: 'Reel up in one tap', body: 'Gone too deep or picked the wrong jig? Retrieve brings the jig straight back up so you can choose again. It disappears once a fish is on.' },
  { eyebrow: 'The strike', spot: 'hookset', demo: 'hookset', title: 'Three taps, fast', body: 'When a fish hits you get about two seconds to bury the hook. Three taps starts the fight.' },
  { eyebrow: 'The fight', spot: 'tension', demo: 'fight', title: 'Hold to reel, release to give line', body: 'Holding gains depth but loads the drag. Releasing bleeds load off.' },
  { eyebrow: 'Aim', spot: 'align', demo: 'fight', title: 'Keep the rod on the fish', body: 'Drag left and right to swing the rod tip. Reeling while they are apart spikes load fast.' },
  { eyebrow: 'Runs', spot: 'run', demo: 'run', title: 'When this lights, stop reeling', body: 'A running fish is taking line no matter what you do. Let go and ride it out.' },
  { eyebrow: 'Landing', spot: 'depth', demo: 'fight', title: 'Zero metres is the boat', body: 'Walk the marker up the ladder to the surface and the fish is yours.' },
];

// --- FISH DATABASE ---
const FISH_SPECIES: Fish[] = [
  { name: "Kembong", archetype: "Panfish", tip: "Light and jittery — just keep steady tension.", minDepth: 0, maxDepth: 90, pullStr: 0.020, erratic: 0.16, aggression: 0.12, stamina: 0.12, runFrames: 40, weightMin: 0.1, weightMax: 0.8, color: "text-slate-300" },
  { name: "Queenfish", archetype: "Speedster", tip: "Fast, flashy runs — yield and let it tire.", minDepth: 0, maxDepth: 50, pullStr: 0.030, erratic: 0.15, aggression: 0.45, stamina: 0.35, runFrames: 80, weightMin: 1, weightMax: 16, color: "text-cyan-300" },
  { name: "Mahi-Mahi", archetype: "Acrobat", tip: "Jumpy sprinter. Expect several short runs.", minDepth: 0, maxDepth: 85, pullStr: 0.035, erratic: 0.13, aggression: 0.55, stamina: 0.40, runFrames: 80, weightMin: 2, weightMax: 40, color: "text-green-400" },
  { name: "Great Barracuda", archetype: "Ambusher", tip: "Violent first burst, then fades quickly.", minDepth: 0, maxDepth: 100, pullStr: 0.045, erratic: 0.11, aggression: 0.50, stamina: 0.30, runFrames: 70, weightMin: 2, weightMax: 50, color: "text-teal-300" },
  { name: "Narrow-barred Spanish Mackerel", archetype: "Screamer", tip: "Blistering initial run — do NOT reel into it.", minDepth: 10, maxDepth: 70, pullStr: 0.040, erratic: 0.12, aggression: 0.70, stamina: 0.45, runFrames: 100, weightMin: 3, weightMax: 70, color: "text-sky-400" },
  { name: "Rainbow Runner", archetype: "Speedster", tip: "Quick and light — smooth pressure wins.", minDepth: 0, maxDepth: 150, pullStr: 0.035, erratic: 0.14, aggression: 0.50, stamina: 0.35, runFrames: 80, weightMin: 1, weightMax: 46, color: "text-lime-300" },
  { name: "Golden Trevally", archetype: "Bulldog", tip: "Strong and steady. Reel between head-shakes.", minDepth: 0, maxDepth: 80, pullStr: 0.055, erratic: 0.07, aggression: 0.45, stamina: 0.55, runFrames: 110, weightMin: 4, weightMax: 15, color: "text-yellow-400" },
  { name: "Cobia", archetype: "Grinder", tip: "Dogged, tireless pull. A patience fight.", minDepth: 0, maxDepth: 70, pullStr: 0.060, erratic: 0.06, aggression: 0.40, stamina: 0.60, runFrames: 120, weightMin: 6, weightMax: 68, color: "text-stone-300" },
  { name: "Coral Trout", archetype: "Reef Diver", tip: "Bolts for structure — turn its head fast.", minDepth: 3, maxDepth: 100, pullStr: 0.070, erratic: 0.05, aggression: 0.40, stamina: 0.40, runFrames: 60, weightMin: 2, weightMax: 24, color: "text-orange-400" },
  { name: "Giant Trevally", archetype: "Brute", tip: "Relentless bulldog. Multiple heavy runs.", minDepth: 10, maxDepth: 188, pullStr: 0.078, erratic: 0.06, aggression: 0.65, stamina: 0.75, runFrames: 160, weightMin: 8, weightMax: 80, color: "text-slate-200" },
  { name: "Sailfish", archetype: "Marathoner", tip: "Long screaming runs. Give line, stay patient.", minDepth: 0, maxDepth: 200, pullStr: 0.050, erratic: 0.10, aggression: 0.80, stamina: 0.85, runFrames: 200, weightMin: 15, weightMax: 100, color: "text-indigo-300" },
  { name: "Green Jobfish", archetype: "Speedster", tip: "Fast for its depth — react to sudden darts.", minDepth: 3, maxDepth: 180, pullStr: 0.050, erratic: 0.09, aggression: 0.50, stamina: 0.50, runFrames: 90, weightMin: 3, weightMax: 15.4, color: "text-emerald-400" },
  { name: "Dogtooth Tuna", archetype: "Reef Cutter", tip: "Explosive first run that cuts you off. Yield!", minDepth: 10, maxDepth: 200, pullStr: 0.088, erratic: 0.07, aggression: 0.85, stamina: 0.70, runFrames: 150, weightMin: 10, weightMax: 131, color: "text-blue-400" },
  { name: "Amberjack", archetype: "Grinder", tip: "Dives hard for the bottom. Endurance battle.", minDepth: 1, maxDepth: 300, pullStr: 0.070, erratic: 0.05, aggression: 0.55, stamina: 0.80, runFrames: 150, weightMin: 8, weightMax: 80, color: "text-amber-400" },
  { name: "Ruby Snapper", archetype: "Deep Steady", tip: "Slow, heavy, honest pull. Grind it up.", minDepth: 90, maxDepth: 300, pullStr: 0.052, erratic: 0.04, aggression: 0.35, stamina: 0.50, runFrames: 90, weightMin: 4, weightMax: 25, color: "text-rose-400" },
  { name: "Rosy Jobfish", archetype: "Deep Steady", tip: "Deep and dogged, but predictable.", minDepth: 40, maxDepth: 300, pullStr: 0.055, erratic: 0.05, aggression: 0.40, stamina: 0.55, runFrames: 100, weightMin: 3, weightMax: 8.2, color: "text-pink-300" },
  { name: "Eightbar Grouper", archetype: "Reef Diver", tip: "Immense structure diver. Never give slack.", minDepth: 150, maxDepth: 300, pullStr: 0.082, erratic: 0.03, aggression: 0.40, stamina: 0.50, runFrames: 70, weightMin: 8, weightMax: 80, color: "text-orange-300" },
  { name: "Almaco Jack", archetype: "Brute", tip: "Huge, tireless. One of the hardest.", minDepth: 5, maxDepth: 160, pullStr: 0.076, erratic: 0.04, aggression: 0.60, stamina: 0.85, runFrames: 170, weightMin: 12, weightMax: 60, color: "text-amber-500" },
  { name: "Oilfish", archetype: "Dead Weight", tip: "Sluggish but crushing. Pure winch war.", minDepth: 100, maxDepth: 300, pullStr: 0.070, erratic: 0.03, aggression: 0.35, stamina: 0.70, runFrames: 120, weightMin: 10, weightMax: 63.5, color: "text-neutral-300" },
  { name: "Giant Grouper", archetype: "Reef Titan", tip: "The boss. It will try to rock you. Max drag.", minDepth: 40, maxDepth: 300, pullStr: 0.082, erratic: 0.02, aggression: 0.50, stamina: 0.60, runFrames: 90, weightMin: 20, weightMax: 400, color: "text-orange-700" },
  // Port Dickson's inshore fish. New species go at the end, so card numbers never change.
  { name: "Crescent Grunter", archetype: "Panfish", tip: "Small, stubborn and jumpy. Reel gently.", minDepth: 0, maxDepth: 35, pullStr: 0.022, erratic: 0.15, aggression: 0.18, stamina: 0.15, runFrames: 45, weightMin: 0.1, weightMax: 0.8, color: "text-stone-300" },
  { name: "Yellowtail Scad", archetype: "Panfish", tip: "Quick little darts. Keep the line just tight.", minDepth: 1, maxDepth: 80, pullStr: 0.020, erratic: 0.16, aggression: 0.15, stamina: 0.12, runFrames: 40, weightMin: 0.1, weightMax: 0.4, color: "text-lime-300" },
  { name: "Yellowfin Barracuda", archetype: "Ambusher", tip: "One sharp burst, then it tires fast.", minDepth: 1, maxDepth: 30, pullStr: 0.028, erratic: 0.12, aggression: 0.40, stamina: 0.22, runFrames: 60, weightMin: 0.2, weightMax: 1.2, color: "text-teal-300" },
  { name: "Spotted Mackerel", archetype: "Screamer", tip: "Fast from the first second. Let it run.", minDepth: 5, maxDepth: 60, pullStr: 0.032, erratic: 0.13, aggression: 0.60, stamina: 0.35, runFrames: 85, weightMin: 0.5, weightMax: 4.5, color: "text-sky-400" },
  { name: "Fourfinger Threadfin", archetype: "Speedster", tip: "Sudden runs and head-shakes. Stay smooth.", minDepth: 0, maxDepth: 25, pullStr: 0.036, erratic: 0.12, aggression: 0.50, stamina: 0.38, runFrames: 80, weightMin: 0.5, weightMax: 12, color: "text-amber-400" },
  { name: "Longfin Trevally", archetype: "Bulldog", tip: "Turns its flat side to you. Steady pressure.", minDepth: 2, maxDepth: 60, pullStr: 0.042, erratic: 0.09, aggression: 0.42, stamina: 0.42, runFrames: 90, weightMin: 0.3, weightMax: 3.5, color: "text-slate-200" },
  { name: "Golden Snapper", archetype: "Reef Diver", tip: "Dives for the rocks. Turn it early.", minDepth: 5, maxDepth: 80, pullStr: 0.055, erratic: 0.06, aggression: 0.40, stamina: 0.42, runFrames: 75, weightMin: 0.5, weightMax: 10.5, color: "text-yellow-400" },
  { name: "Red Snapper", archetype: "Bulldog", tip: "Heavy head-shakes. Lift it off the bottom.", minDepth: 12, maxDepth: 100, pullStr: 0.050, erratic: 0.05, aggression: 0.38, stamina: 0.48, runFrames: 80, weightMin: 0.8, weightMax: 7.9, color: "text-rose-400" },
  { name: "Common Grouper", archetype: "Reef Diver", tip: "Bolts for its hole. Never give it slack.", minDepth: 1, maxDepth: 100, pullStr: 0.068, erratic: 0.04, aggression: 0.40, stamina: 0.42, runFrames: 65, weightMin: 1, weightMax: 15, color: "text-orange-400" },
  { name: "Hardtail Scad", archetype: "Speedster", tip: "Hard, fast runs for its size. Keep it coming.", minDepth: 1, maxDepth: 100, pullStr: 0.034, erratic: 0.13, aggression: 0.48, stamina: 0.38, runFrames: 80, weightMin: 0.3, weightMax: 4, color: "text-emerald-400" },
  { name: "Houndfish", archetype: "Acrobat", tip: "Leaps and thrashes near the top. Stay in line.", minDepth: 0, maxDepth: 25, pullStr: 0.030, erratic: 0.16, aggression: 0.50, stamina: 0.30, runFrames: 70, weightMin: 0.5, weightMax: 6.4, color: "text-cyan-300" },
  { name: "Bigeye Trevally", archetype: "Speedster", tip: "Hits hard, then runs with the school. Keep pressure on.", minDepth: 1, maxDepth: 96, pullStr: 0.048, erratic: 0.10, aggression: 0.52, stamina: 0.48, runFrames: 95, weightMin: 0.5, weightMax: 18, color: "text-slate-200" },
  // Added with the jigging species list for the six offshore spots.
  { name: "Longtail Tuna", archetype: "Speedster", tip: "Long, fast runs. Let the drag do the work.", minDepth: 0, maxDepth: 100, pullStr: 0.048, erratic: 0.10, aggression: 0.62, stamina: 0.58, runFrames: 120, weightMin: 2, weightMax: 35.9, color: "text-blue-400" },
  { name: "Mackerel Tuna", archetype: "Speedster", tip: "Never stops shaking. Keep the line tight.", minDepth: 0, maxDepth: 150, pullStr: 0.042, erratic: 0.12, aggression: 0.58, stamina: 0.48, runFrames: 95, weightMin: 1, weightMax: 14, color: "text-sky-400" },
  { name: "Yellowfin Tuna", archetype: "Marathoner", tip: "Deep, circling power. Settle in for a long one.", minDepth: 10, maxDepth: 250, pullStr: 0.082, erratic: 0.07, aggression: 0.80, stamina: 0.85, runFrames: 180, weightMin: 5, weightMax: 200, color: "text-yellow-400" },
  { name: "Bigeye Tuna", archetype: "Marathoner", tip: "Heavy and deep. Gain line a little at a time.", minDepth: 50, maxDepth: 300, pullStr: 0.084, erratic: 0.05, aggression: 0.75, stamina: 0.88, runFrames: 180, weightMin: 10, weightMax: 197, color: "text-indigo-300" },
  { name: "Skipjack Tuna", archetype: "Speedster", tip: "Quick and frantic. Smooth pressure lands it.", minDepth: 0, maxDepth: 150, pullStr: 0.038, erratic: 0.14, aggression: 0.56, stamina: 0.42, runFrames: 85, weightMin: 1, weightMax: 34.5, color: "text-cyan-300" },
  { name: "Wahoo", archetype: "Screamer", tip: "One of the fastest runs at sea. Hands off the reel!", minDepth: 0, maxDepth: 150, pullStr: 0.054, erratic: 0.11, aggression: 0.82, stamina: 0.55, runFrames: 140, weightMin: 5, weightMax: 83, color: "text-sky-400" },
  { name: "Diamond Trevally", archetype: "Bulldog", tip: "Turns its flat side and circles. Steady pressure.", minDepth: 10, maxDepth: 100, pullStr: 0.052, erratic: 0.07, aggression: 0.42, stamina: 0.55, runFrames: 105, weightMin: 1, weightMax: 25, color: "text-slate-200" },
  { name: "Bluefin Trevally", archetype: "Brute", tip: "Hits hard and heads for the reef. Lean on it.", minDepth: 1, maxDepth: 190, pullStr: 0.060, erratic: 0.08, aggression: 0.60, stamina: 0.60, runFrames: 120, weightMin: 1, weightMax: 43.5, color: "text-blue-400" },
  { name: "Mangrove Jack", archetype: "Reef Diver", tip: "Straight for the rocks. Stop it early.", minDepth: 1, maxDepth: 120, pullStr: 0.064, erratic: 0.06, aggression: 0.45, stamina: 0.42, runFrames: 70, weightMin: 1, weightMax: 12, color: "text-rose-400" },
  { name: "Red Emperor", archetype: "Bulldog", tip: "Big, slow head-shakes. Lift and hold.", minDepth: 5, maxDepth: 180, pullStr: 0.060, erratic: 0.05, aggression: 0.38, stamina: 0.55, runFrames: 90, weightMin: 1, weightMax: 32.7, color: "text-rose-400" },
  { name: "Longnose Emperor", archetype: "Bulldog", tip: "Stubborn head-shakes. Keep it off the reef.", minDepth: 1, maxDepth: 185, pullStr: 0.054, erratic: 0.07, aggression: 0.42, stamina: 0.48, runFrames: 85, weightMin: 1, weightMax: 14, color: "text-emerald-400" },
  { name: "Blue-lined Snapper", archetype: "Panfish", tip: "Small and busy. Reel gently.", minDepth: 3, maxDepth: 150, pullStr: 0.022, erratic: 0.14, aggression: 0.18, stamina: 0.16, runFrames: 45, weightMin: 0.1, weightMax: 1, color: "text-yellow-400" },
  { name: "Pearl Perch", archetype: "Deep Steady", tip: "Solid and honest. Bring it up smoothly.", minDepth: 70, maxDepth: 180, pullStr: 0.046, erratic: 0.05, aggression: 0.34, stamina: 0.42, runFrames: 75, weightMin: 0.5, weightMax: 7, color: "text-pink-300" },
  { name: "Rusty Jobfish", archetype: "Deep Steady", tip: "Fast for a deep fish. Expect one good run.", minDepth: 50, maxDepth: 300, pullStr: 0.050, erratic: 0.08, aggression: 0.46, stamina: 0.50, runFrames: 95, weightMin: 1, weightMax: 11.5, color: "text-orange-300" },
  { name: "Painted Sweetlips", archetype: "Bulldog", tip: "Slow, heavy pulls. Don't rush its soft mouth.", minDepth: 2, maxDepth: 100, pullStr: 0.044, erratic: 0.06, aggression: 0.30, stamina: 0.42, runFrames: 75, weightMin: 0.5, weightMax: 6.3, color: "text-stone-300" },
  { name: "Starry Triggerfish", archetype: "Panfish", tip: "Short, strong tugs. Mind the teeth.", minDepth: 7, maxDepth: 150, pullStr: 0.032, erratic: 0.10, aggression: 0.30, stamina: 0.28, runFrames: 50, weightMin: 0.3, weightMax: 3, color: "text-teal-300" },
  { name: "Lizardfish", archetype: "Panfish", tip: "Grabs the jig and hangs on. Just wind.", minDepth: 10, maxDepth: 100, pullStr: 0.020, erratic: 0.08, aggression: 0.30, stamina: 0.12, runFrames: 35, weightMin: 0.1, weightMax: 2, color: "text-stone-300" },
  { name: "Squirrelfish", archetype: "Panfish", tip: "Small, spiny and lively. Easy does it.", minDepth: 1, maxDepth: 122, pullStr: 0.024, erratic: 0.13, aggression: 0.24, stamina: 0.18, runFrames: 45, weightMin: 0.1, weightMax: 2.6, color: "text-orange-400" },
  { name: "Blacktip Reef Shark", archetype: "Brute", tip: "Raw power. Let it run and stay patient.", minDepth: 0, maxDepth: 75, pullStr: 0.074, erratic: 0.06, aggression: 0.70, stamina: 0.70, runFrames: 150, weightMin: 3, weightMax: 13.6, color: "text-neutral-300" },
];

const COVER_BUBBLES = [
  { left: '8%', size: 4, delay: 0.0, dur: 11 },
  { left: '18%', size: 6, delay: 2.6, dur: 9 },
  { left: '29%', size: 3, delay: 1.2, dur: 13 },
  { left: '41%', size: 5, delay: 4.1, dur: 10 },
  { left: '56%', size: 3, delay: 0.7, dur: 12 },
  { left: '68%', size: 7, delay: 3.3, dur: 9.5 },
  { left: '79%', size: 4, delay: 1.9, dur: 14 },
  { left: '91%', size: 5, delay: 5.0, dur: 11.5 },
];


// The fish on the line while the tutorial plays its demos.
const DEMO_FISH = { name: 'Giant Trevally', weightKg: 24 };

// --- HELPERS ---
const FRAME_MS = 1000 / 60;
function smoothFactor(k: number, dt: number): number { return 1 - Math.pow(1 - k, dt); }
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const buzz = (pattern: number | number[]) => { try { navigator.vibrate?.(pattern); } catch { /* unsupported */ } };
const kg3 = (v: number | null | undefined) => (typeof v === 'number' && Number.isFinite(v) ? v.toFixed(3) : '—');

const ACCENT_HEX: Record<string, string> = {
  'text-slate-300': '#cbd5e1', 'text-cyan-300': '#67e8f9', 'text-green-400': '#4ade80',
  'text-teal-300': '#5eead4', 'text-sky-400': '#38bdf8', 'text-lime-300': '#bef264',
  'text-[#FFB020]': '#facc15', 'text-stone-300': '#d6d3d1', 'text-orange-400': '#fb923c',
  'text-slate-200': '#e2e8f0', 'text-indigo-300': '#a5b4fc', 'text-emerald-400': '#34d399',
  'text-blue-400': '#60a5fa', 'text-amber-400': '#fbbf24', 'text-rose-400': '#fb7185',
  'text-pink-300': '#f9a8d4', 'text-orange-300': '#fdba74', 'text-amber-500': '#f59e0b',
  'text-neutral-300': '#d4d4d4', 'text-orange-700': '#c2410c',
};
const accentOf = (fish: Fish) => ACCENT_HEX[fish.color] || '#4DD0E1';

function rollWeight(fish: Fish): number { return fish.weightMin + (fish.weightMax - fish.weightMin) * Math.pow(Math.random(), 2); }

function computeEncounter(fish: Fish, hookDepth: number, jig: Jig): Encounter {
  const weightKg = rollWeight(fish);
  const weightFactor = clamp((weightKg - fish.weightMin) / (fish.weightMax - fish.weightMin), 0, 1);
  const depthFactor = clamp(hookDepth / MAX_DEPTH, 0, 1);
  const jigLeverage = 1 - ((jig.weight - 60) / (300 - 60)) * 0.25;

  const pull = fish.pullStr * (1 + 0.5 * weightFactor) * (1 + 0.4 * depthFactor) * DIFF;
  const reelRate = Math.max(MIN_REEL * EASE, BASE_REEL * EASE * (1 - 0.35 * weightFactor) * (1 - 0.30 * depthFactor));
  const reelTensionMult = (1 + 0.6 * weightFactor + 0.4 * depthFactor) * jigLeverage * DIFF;

  const runPull = (1.3 + fish.aggression * 0.6 + weightFactor * 0.5) * DIFF;
  const runFramesEff = fish.runFrames * (1 + fish.stamina * 0.6 + weightFactor * 0.5) * DIFF;
  const runBudget = Math.round(fish.aggression * fish.stamina * 4 * DIFF);
  const reRunChance = (0.0006 + fish.aggression * fish.stamina * 0.004) * DIFF;

  const pullComponent = fish.pullStr * (1 + 0.5 * weightFactor) * (1 + 0.4 * depthFactor) * 300;
  const runComponent = (fish.aggression * 0.5 + fish.stamina * 0.5) * 22;
  const erraticComponent = fish.erratic * 55;
  const depthComponent = depthFactor * 18;
  const weightComponent = weightFactor * 14;
  const difficulty = clamp(pullComponent * 0.6 + runComponent + erraticComponent + depthComponent + weightComponent, 5, 100);
  const stars = difficulty < 20 ? 1 : difficulty < 38 ? 2 : difficulty < 55 ? 3 : difficulty < 72 ? 4 : 5;

  return {
    ...fish, weightKg, weight: weightKg.toFixed(3), hookDepth, weightFactor, depthFactor,
    pull, reelRate, reelTensionMult, runPull, runFramesEff, runBudget, reRunChance, difficulty, stars,
  };
}

function getMoonAndTideData() {
  const date = new Date();
  const timeString = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Kuala_Lumpur', hour: 'numeric', minute: '2-digit', hour12: true }).format(date);
  const synodic = 29.53058867;
  const knownNewMoon = new Date('2026-01-18T00:00:00Z');
  const diff = date.getTime() - knownNewMoon.getTime();
  const cycle = (diff / (1000 * 60 * 60 * 24)) % synodic;
  const phase = cycle < 0 ? cycle + synodic : cycle;

  let phaseName = "";
  let currentObj: Current = CURRENTS[1];

  if (phase < 1.84 || phase > 27.68) { phaseName = "New Moon"; currentObj = CURRENTS[2]; }
  else if (phase < 5.53) { phaseName = "Waxing Crescent"; currentObj = CURRENTS[1]; }
  else if (phase < 9.22) { phaseName = "First Quarter"; currentObj = CURRENTS[0]; }
  else if (phase < 12.91) { phaseName = "Waxing Gibbous"; currentObj = CURRENTS[1]; }
  else if (phase < 16.60) { phaseName = "Full Moon"; currentObj = CURRENTS[2]; }
  else if (phase < 20.29) { phaseName = "Waning Gibbous"; currentObj = CURRENTS[1]; }
  else if (phase < 23.98) { phaseName = "Last Quarter"; currentObj = CURRENTS[0]; }
  else { phaseName = "Waning Crescent"; currentObj = CURRENTS[1]; }

  return { timeString, phaseName, currentObj };
}

// Countdown Calculation Helper
function calculateTimeRemaining(targetDateIso: string): TimeRemaining {
  const total = Date.parse(targetDateIso) - Date.now();
  if (total <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isEnded: true };
  }
  const seconds = Math.floor((total / 1000) % 60);
  const minutes = Math.floor((total / (1000 * 60)) % 60);
  const hours = Math.floor((total / (1000 * 60 * 60)) % 24);
  const days = Math.floor(total / (1000 * 60 * 60 * 24));
  return { days, hours, minutes, seconds, isEnded: false };
}

// --- SMALL UI PARTS ---
function Stars({ n }: { n: number }) {
  return (
    <span aria-label={`${n} of 5 difficulty`} className="tracking-[0.15em]">
      {'\u2586'.repeat(n)}<span className="opacity-20">{'\u2586'.repeat(5 - n)}</span>
    </span>
  );
}

const starHex = (n: number) => n >= 5 ? '#FF3B47' : n >= 4 ? '#FF8A3B' : n >= 3 ? '#FFB020' : n >= 2 ? '#B8D949' : '#3DDC97';

function StatRow({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="fs-label w-[74px] desk:w-[96px] shrink-0">{label}</span>
      <div className="flex-1 h-[3px] bg-[#111A22]">
        <div className="h-full" style={{ width: `${clamp(value * 100, 0, 100)}%`, backgroundColor: color }} />
      </div>
    </div>
  );
}

/** Which fish a jig or technique favours. */
function SuitsTag({ suits, lang }: { suits: Suits; lang: GameLang }) {
  return <span className="text-[13px] font-semibold" style={{ color: SUITS_COLOR[suits] }}>{SUITS_TEXT[suits][lang]}</span>;
}

/** The four techniques side by side: the path each one draws, its rhythm, and what it draws in. */
function TechniqueChart({ lang }: { lang: GameLang }) {
  return (
    <ul className="mt-3 grid grid-cols-4 gap-1.5">
      {TECHNIQUES.map((tech) => (
        <li key={tech.id} className="flex flex-col items-center rounded-[12px] border border-[#1C2733] bg-[#05070A] px-1 pb-2 pt-2 text-center">
          <svg aria-hidden="true" viewBox="0 0 48 56" className="h-[52px]"><path d={tech.path} fill="none" stroke={SUITS_COLOR[tech.suits]} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <span className="mt-1.5 text-[12px] font-bold leading-tight text-white">{tech.name[lang]}</span>
          <span className="mt-1 text-[11px] leading-tight text-[#B8C4D0]">{tech.rhythm[lang]}</span>
          <span className="mt-auto pt-1 text-[11px] font-semibold leading-tight" style={{ color: SUITS_COLOR[tech.suits] }}>{SUITS_TEXT[tech.suits][lang]}</span>
        </li>
      ))}
    </ul>
  );
}

/** The jig as it looks on the line, nose up, drawn around (0, 0) at the given length. */
function JigShape({ style, length }: { style: JigStyle; length: number }) {
  const h = length, w = (length / style.length) * 0.225 * style.width, id = `jig-${style.id}`;
  const d = `M0 ${-h / 2}` + style.outline.map((c) => `C${c.map((v, i) => (v * (i % 2 ? h : w)).toFixed(2)).join(' ')}`).join('') + 'Z';
  return (
    <>
      <defs>
        <linearGradient id={id} x1=".05" x2=".95">
          {[0, 0.4, 0.62, 1].map((at, i) => <stop key={at} offset={at} stopColor={`rgb(${style.colors[i].join()})`} />)}
        </linearGradient>
      </defs>
      <path d={d} fill={`url(#${id})`} />
      <circle cy={-h * 0.34} r={Math.max(1, h * 0.032)} fill="#05070A" stroke="#fff" strokeWidth=".6" />
    </>
  );
}

function JigIcon({ style, size }: { style: JigStyle; size: number }) {
  const h = size * style.length;
  return <svg viewBox={`-9 ${-h / 2} 18 ${h}`} width="18" height={h}><JigShape style={style} length={h} /></svg>;
}

/** The path each jig takes on the way down, traced from the movement the game really uses. */
const FALL_PATHS = new Map(JIG_STYLES.map((style) => {
  const pts: [number, number][] = [];
  for (let i = 0; i <= 120; i++) {
    const t = (i / 120) * style.preview, at = style.fall(t);
    pts.push([32 + at.x * 165, 24 + ((0.045 * t + at.y) / (0.045 * style.preview)) * 46]);
  }
  const [x, y] = pts[120], [px, py] = pts[112];
  return [style.id, { d: 'M' + pts.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L'), x, y, turn: (Math.atan2(y - py, x - px) * 180) / Math.PI }];
}));

function JigFallIcon({ style, on }: { style: JigStyle; on: boolean }) {
  const path = FALL_PATHS.get(style.id)!;
  const ink = on ? '#4DD0E1' : '#8FA0AF';
  return (
    <svg viewBox="0 0 64 80" className="h-[70px] w-full max-w-[64px] desk:h-[80px]">
      <g transform="translate(32 10) rotate(-90)"><JigShape style={style} length={36 * style.length} /></g>
      <path d={path.d} fill="none" stroke={ink} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M5 0L-2 -3.600L-2 3.600Z" fill={ink} transform={`translate(${path.x.toFixed(1)} ${path.y.toFixed(1)}) rotate(${path.turn.toFixed(0)})`} />
    </svg>
  );
}

/** Whether a press landed on a button that does something, for the click sound. */
const isLiveButton = (target: EventTarget) =>
  target instanceof Element && !!target.closest('button:not(:disabled):not([aria-disabled="true"])');

// --- INTERNAL SIMULATOR COMPONENT ---
function FishingSimulator({ account, onCatchSaved }: { account: HubAccount; onCatchSaved: () => void }) {
  const { user, hasProfile, profile } = account;
  const playerName = profile?.displayName ?? '';
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { lang, t } = useGameLanguage();
  // The render loop sets some text directly, so it reads the language from a ref.
  const langRef = useRef(lang);
  useEffect(() => { langRef.current = lang; }, [lang]);
  const frameRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  const depthTextRef = useRef<HTMLSpanElement>(null);
  const depthMarkerRef = useRef<HTMLDivElement>(null);
  const spoolTextRef = useRef<HTMLSpanElement>(null);
  const spoolBarRef = useRef<HTMLDivElement>(null);
  const tensionBarRef = useRef<HTMLDivElement>(null);
  const tensionTextRef = useRef<HTMLSpanElement>(null);
  const alignFishRef = useRef<HTMLDivElement>(null);
  const alignRodRef = useRef<HTMLDivElement>(null);
  const alignGapRef = useRef<HTMLDivElement>(null);
  const alignTextRef = useRef<HTMLSpanElement>(null);
  const runBandRef = useRef<HTMLDivElement>(null);
  const spoolWarnRef = useRef<HTMLDivElement>(null);
  const hookTimerBarRef = useRef<HTMLDivElement>(null);

  const [gameState, showGameState] = useState<GameState>('COVER');
  // The game loop reads the ref, so both change together. If the ref waited for the next
  // render, the loop could run a frame of a fight whose fish is already gone.
  const gameStateRef = useRef<GameState>(gameState);
  const setGameState = useCallback((next: GameState) => { gameStateRef.current = next; showGameState(next); }, []);
  const [activeCurrent, setActiveCurrent] = useState<Current>(CURRENTS[0]);
  const [moonPhase, setMoonPhase] = useState("");
  const [localTime, setLocalTime] = useState("");
  const [selectedJig, setSelectedJig] = useState<Jig>(JIGS[1]);
  const [jigStyle, setJigStyle] = useState<JigStyle>(DEFAULT_JIG_STYLE);
  const [technique, setTechnique] = useState<Technique | null>(null);
  const [techniqueReader] = useState(createTechniqueReader);
  const [caughtFish, setCaughtFish] = useState<Encounter | null>(null);
  const [snapReason, setSnapReason] = useState<{ key: GameStringKey; fish?: string } | null>(null);
  const [hookSets, setHookSets] = useState(0);
  const [encounter, setEncounter] = useState<Encounter | null>(null);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  // Catch card: the player's tally for the species just landed, and whether the card is open.
  const [catchStats, setCatchStats] = useState<CatchStats | null>(null);
  const [cardOpen, setCardOpen] = useState(false);
  // The catch log, ranking or profile, open over a screen between drops.
  const [hub, setHub] = useState<HubTab | null>(null);
  const [editingProfile, setEditingProfile] = useState(false);
  const caughtAtRef = useRef<Date>(new Date());
  const loggedRef = useRef<unknown>(null);

  const [fitScreen, setFitScreen] = useState(false);
  const [isTouch, setIsTouch] = useState(false);

  const [tutorialOpen, setTutorialOpen] = useState(false);
  const [tutorialStep, setTutorialStep] = useState(0);
  const [spotRect, setSpotRect] = useState<{ left: number; top: number; width: number; height: number } | null>(null);
  const [demoHookSets, setDemoHookSets] = useState(0);
  const spotEls = useRef<Partial<Record<SpotKey, HTMLElement | null>>>({});
  const demoRef = useRef<{ mode: DemoMode; t: number }>({ mode: 'idle', t: 0 });

  const isInteracting = useRef(false);
  const hasJigged = useRef(false);
  const dropBiteDepth = useRef<number | null>(null);
  const pointerX = useRef(BASE_WIDTH / 2);
  const pointerHeld = useRef(false);
  const dims = useRef({ w: BASE_WIDTH, h: BASE_HEIGHT });
  const animationFrameId = useRef<number | undefined>(undefined);
  const coverSeen = useRef(false);

  // The fishing spot. The last one chosen is remembered on this device.
  const [place, setPlace] = useState<Place>(DEEP_SEA);
  const placeRef = useRef<Place>(place);
  useEffect(() => { placeRef.current = place; }, [place]);
  useEffect(() => { setPlace(readPlace()); }, []);
  const choosePlace = useCallback((next: Place) => { setPlace(next); savePlace(next); }, []);

  const activeCurrentRef = useRef<Current>(activeCurrent);
  const selectedJigRef = useRef<Jig>(selectedJig);
  const jigStyleRef = useRef<JigStyle>(jigStyle);
  const techniqueRef = useRef<Technique | null>(null);
  useEffect(() => { activeCurrentRef.current = activeCurrent; }, [activeCurrent]);
  useEffect(() => { selectedJigRef.current = selectedJig; }, [selectedJig]);
  useEffect(() => { jigStyleRef.current = jigStyle; }, [jigStyle]);

  const spoolTierRef = useRef('');
  const tensionTierRef = useRef('');
  const alignTierRef = useRef('');
  const wasRunningRef = useRef(false);

  const gameData = useRef({
    depth: 0, lineOut: 0, velocity: 0,
    tension: 0, fishX: 0, fishTargetX: 0, rodX: 0, runTimer: 0, runsRemaining: 0,
    away: 0, // metres the fish has run along the seabed, once it can't go any deeper
    activeFish: null as Encounter | null, hookWindowTimer: 0
  });

  const step = TUTORIAL_STEPS[tutorialStep];
  const stepText = lang === 'ms' ? TUTORIAL_MS[tutorialStep] : step;
  const demoMode: DemoMode = tutorialOpen ? step.demo : 'idle';
  const demoFight = demoMode === 'fight' || demoMode === 'run';

  useEffect(() => {
    const coarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
    setIsTouch(coarse);
    if (coarse || window.innerWidth < 640) setFitScreen(true);
  }, []);

  useEffect(() => {
    const onFsChange = () => { if (!document.fullscreenElement && fitScreen && !isTouch) setFitScreen(false); };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, [fitScreen, isTouch]);

  const toggleFitScreen = useCallback(async () => {
    const next = !fitScreen;
    setFitScreen(next);
    try {
      if (next) {
        await rootRef.current?.requestFullscreen?.();
        if (isTouch) await (screen.orientation as unknown as { lock?: (o: string) => Promise<void> })?.lock?.('portrait');
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch { /* CSS fit still applies */ }
  }, [fitScreen, isTouch]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const holder = frameRef.current;
    if (!canvas || !holder) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const applySize = () => {
      const rect = holder.getBoundingClientRect();
      const w = Math.max(240, Math.round(rect.width));
      const h = Math.max(360, Math.round(rect.height));
      // Sharper than 2x costs frames on phones and isn't visible; on a big monitor, the
      // total number of pixels is what costs, so that is capped too.
      const dpr = Math.min(window.devicePixelRatio || 1, 2, Math.max(1, Math.sqrt(4_500_000 / (w * h))));

      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const prev = dims.current;
      dims.current = { w, h };
      pointerX.current = clamp(pointerX.current * (w / (prev.w || w)), 0, w);
    };

    applySize();
    const ro = new ResizeObserver(applySize);
    ro.observe(holder);
    window.addEventListener('orientationchange', applySize);
    return () => { ro.disconnect(); window.removeEventListener('orientationchange', applySize); };
  }, []);

  const resetDrop = useCallback(() => {
    hasJigged.current = false;
    techniqueReader.reset();
    techniqueRef.current = null;
    setTechnique(null);
    dropBiteDepth.current = null;
    isInteracting.current = false;
    pointerHeld.current = false;
    pointerX.current = dims.current.w / 2;
    gameData.current = {
      depth: 0, lineOut: 0, velocity: 0,
      tension: 0, fishX: 0, fishTargetX: 0, rodX: 0, runTimer: 0, runsRemaining: 0, away: 0,
      activeFish: null, hookWindowTimer: 0
    };
    setEncounter(null);
    setHookSets(0);
    setSaveStatus('idle');
    setCatchStats(null);
    setCardOpen(false);
    setGameState(coverSeen.current ? 'SETUP' : 'COVER');
  }, [setGameState, techniqueReader]);

  const generateConditions = useCallback(() => {
    const { timeString, phaseName, currentObj } = getMoonAndTideData();
    setLocalTime(timeString);
    setMoonPhase(phaseName);
    setActiveCurrent(currentObj);
    resetDrop();
  }, [resetDrop]);

  useEffect(() => {
    generateConditions();
    const timer = setInterval(() => setLocalTime(getMoonAndTideData().timeString), 60000);
    return () => clearInterval(timer);
  }, [generateConditions]);

  // Save catch to Supabase when landed
  useEffect(() => {
    if (gameState === 'CAUGHT' && caughtFish && user && hasProfile && saveStatus === 'idle') {
      const recordCatch = async () => {
        if (!supabase) return;
        setSaveStatus('saving');
        const { error } = await supabase.from('catches').insert([
          {
            profile_id: user.id,
            species: caughtFish.name,
            weight_kg: Number(caughtFish.weightKg.toFixed(3)),
            depth_m: caughtFish.hookDepth,
          }
        ]);

        if (error) {
          console.error(`Error saving catch: ${error.message}`, { code: error.code });
          setSaveStatus('error');
        } else {
          setSaveStatus('saved');
          onCatchSaved(); // Refresh global leaderboard
          // Count and record for the card, read after the insert so they include this fish.
          fetchCatchStats(supabase, user.id, caughtFish.name).then(setCatchStats).catch(() => { /* the card just omits the tally */ });
        }
      };
      recordCatch();
    }
  }, [gameState, caughtFish, user, hasProfile, saveStatus, onCatchSaved]);

  useEffect(() => { if (caughtFish) caughtAtRef.current = new Date(); }, [caughtFish]);

  // Not saving to the database (guest, or no profile yet): keep the tally on this device.
  useEffect(() => {
    if (gameState !== 'CAUGHT' || !caughtFish) return;
    if (SCORES_ONLINE && user && hasProfile) return;
    if (loggedRef.current === caughtFish) return;
    loggedRef.current = caughtFish;
    setCatchStats(addGuestCatch(caughtFish.name, caughtFish.weightKg, caughtFish.hookDepth, caughtFish));
  }, [gameState, caughtFish, user, hasProfile]);

  const openTutorial = useCallback(() => { setTutorialStep(0); setTutorialOpen(true); }, []);
  const closeTutorial = useCallback(() => {
    setTutorialOpen(false);
    demoRef.current = { mode: 'idle', t: 0 };
    gameData.current.depth = 0;
    gameData.current.lineOut = 0;
    gameData.current.tension = 0;
    gameData.current.runTimer = 0;
    gameData.current.fishX = 0;
    gameData.current.rodX = 0;
    if (runBandRef.current) runBandRef.current.style.opacity = '0';
  }, []);

  const leaveCover = useCallback(() => {
    coverSeen.current = true;
    setGameState('MAP');
  }, [setGameState]);

  const openHub = useCallback((tab: HubTab) => { setEditingProfile(false); setHub(tab); }, []);
  const closeHub = useCallback(() => { setEditingProfile(false); setHub(null); }, []);

  const backToCover = useCallback(() => {
    coverSeen.current = false;
    closeHub();
    resetDrop();
  }, [closeHub, resetDrop]);

  const coverToTutorial = useCallback(() => {
    coverSeen.current = true;
    setGameState('SETUP');
    setTutorialStep(0);
    setTutorialOpen(true);
  }, [setGameState]);

  const nextTutorial = useCallback(() => {
    if (tutorialStep >= TUTORIAL_STEPS.length - 1) { closeTutorial(); return; }
    setTutorialStep(tutorialStep + 1);
  }, [tutorialStep, closeTutorial]);

  const prevTutorial = useCallback(() => setTutorialStep((s) => Math.max(0, s - 1)), []);

  useEffect(() => { demoRef.current = { mode: demoMode, t: 0 }; }, [demoMode]);

  useEffect(() => {
    if (demoMode !== 'hookset') { setDemoHookSets(0); return; }
    const id = setInterval(() => setDemoHookSets((n) => (n + 1) % 4), 420);
    return () => clearInterval(id);
  }, [demoMode]);

  useEffect(() => {
    if (!tutorialOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeTutorial();
      else if (e.key === 'ArrowLeft') prevTutorial();
      else if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'Enter') { e.preventDefault(); nextTutorial(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [tutorialOpen, closeTutorial, nextTutorial, prevTutorial]);

  useEffect(() => {
    if (!tutorialOpen) { setSpotRect(null); return; }
    let raf = 0;
    const measure = () => {
      const frame = frameRef.current;
      if (!frame) return;
      const fr = frame.getBoundingClientRect();
      const pad = 8;

      if (step.spot === 'water') {
        setSpotRect({ left: fr.width * 0.12, top: fr.height * 0.44, width: fr.width * 0.76, height: fr.height * 0.3 });
        return;
      }
      const el = spotEls.current[step.spot];
      if (!el) { setSpotRect(null); return; }
      const r = el.getBoundingClientRect();
      setSpotRect({ left: r.left - fr.left - pad, top: r.top - fr.top - pad, width: r.width + pad * 2, height: r.height + pad * 2 });
    };
    raf = requestAnimationFrame(measure);
    window.addEventListener('resize', measure);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', measure); };
  }, [tutorialOpen, tutorialStep, step.spot, demoFight]);

  const triggerBite = useCallback(() => {
    dropBiteDepth.current = null;
    const depth = gameData.current.depth;
    const species = pickFish(placeRef.current, depth, FISH_SPECIES, (name) => favour(name, jigStyleRef.current.suits, techniqueRef.current?.suits));

    if (Math.random() <= INSTANT_SNAP_CHANCE) {
      buzz(120);
      setSnapReason({ key: 'snap.monster', fish: species.name });
      setGameState('SNAPPED');
      return;
    }

    const enc = computeEncounter(species, depth, selectedJigRef.current);
    gameData.current.activeFish = enc;
    gameData.current.tension = START_TENSION;
    gameData.current.fishX = 0;
    gameData.current.hookWindowTimer = HOOK_WINDOW_FRAMES;
    setEncounter(enc);

    if (gameData.current.lineOut >= MAX_LINE) {
      buzz(120);
      setSnapReason({ key: 'snap.spoolEmpty' });
      setGameState('SNAPPED');
    } else {
      buzz([0, 40, 60, 40]);
      setHookSets(0);
      setGameState('FISH_ON');
    }
  }, [setGameState]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const JIG_PULL_VELOCITY = -0.0333;
    const ACCELERATION_RATE = 0.05;
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const drawScene = createScene();
    const playSound = startPlaySound(canvas);
    let lastTime = performance.now();

    const render = (now: number) => {
      animationFrameId.current = requestAnimationFrame(render);
      const W = dims.current.w;
      const H = dims.current.h;

      let dt = (now - lastTime) / FRAME_MS;
      lastTime = now;
      if (!Number.isFinite(dt) || dt <= 0) dt = 1;
      if (dt > 4) dt = 4;

      const state = gameStateRef.current;
      const activeCur = activeCurrentRef.current;
      const jig = selectedJigRef.current;
      const seabed = placeRef.current.depth;
      const demo = demoRef.current.mode;

      let isMaxLine = false;
      let running = false;

      if (demo !== 'idle') {
        demoRef.current.t += dt;
        const t = demoRef.current.t;
        if (demo === 'drop') {
          gameData.current.depth = (t * 0.55 * Math.max(0.35, seabed / MAX_DEPTH)) % seabed;
        } else if (demo === 'hookset') {
          gameData.current.depth = seabed * 0.43;
        } else {
          gameData.current.depth = seabed * (0.3 + Math.sin(t / 90) * 0.087);
          gameData.current.tension = demo === 'run' ? 62 + Math.sin(t / 22) * 30 : 44 + Math.sin(t / 40) * 32;
          gameData.current.fishX = Math.sin(t / 55) * 0.75;
          gameData.current.rodX = Math.sin(t / 55 - 1.1) * 0.55;
          running = demo === 'run';
        }
        gameData.current.lineOut = gameData.current.depth * (1 + (activeCur.factor / jig.weight));
      }

      if (demo === 'idle' && (state === 'DROPPING' || state === 'BOTTOM')) {
        const seen = techniqueReader.tick(isInteracting.current, (dt * FRAME_MS) / 1000);
        if (seen !== techniqueRef.current) { techniqueRef.current = seen; setTechnique(seen); }

        if (dropBiteDepth.current !== null && gameData.current.depth >= dropBiteDepth.current) { triggerBite(); return; }
        if (hasJigged.current && gameData.current.depth > 10 && Math.random() < 0.0012 * dt) { triggerBite(); return; }

        const targetVelocity = isInteracting.current ? JIG_PULL_VELOCITY : jig.termVel;
        gameData.current.velocity += (targetVelocity - gameData.current.velocity) * smoothFactor(ACCELERATION_RATE, dt);
        gameData.current.depth += gameData.current.velocity * dt;

        if (gameData.current.depth <= 0) {
          gameData.current.depth = 0;
          gameData.current.velocity = 0;
          if (hasJigged.current) { resetDrop(); return; }
        }

        gameData.current.lineOut = gameData.current.depth * (1 + (activeCur.factor / jig.weight));
        isMaxLine = gameData.current.lineOut >= MAX_LINE;

        if (isMaxLine) {
          gameData.current.lineOut = MAX_LINE;
          gameData.current.depth = MAX_LINE / (1 + (activeCur.factor / jig.weight));
          gameData.current.velocity = 0;
        }
        if (gameData.current.depth >= seabed) {
          gameData.current.depth = seabed; // rests here until it is lifted
          gameData.current.velocity = 0;
          gameData.current.lineOut = seabed * (1 + (activeCur.factor / jig.weight));
          if (state !== 'BOTTOM') setGameState('BOTTOM');
        }
      }

      if (demo === 'idle' && state === 'FISH_ON') {
        gameData.current.hookWindowTimer -= dt;
        if (gameData.current.hookWindowTimer <= 0) {
          gameData.current.activeFish = null;
          setEncounter(null);
          setHookSets(0);
          setGameState(gameData.current.depth >= seabed ? 'BOTTOM' : 'DROPPING');
        } else {
          gameData.current.velocity += (jig.termVel - gameData.current.velocity) * smoothFactor(ACCELERATION_RATE, dt);
          gameData.current.depth += gameData.current.velocity * dt;
          if (gameData.current.depth >= seabed) { gameData.current.depth = seabed; gameData.current.velocity = 0; }
          gameData.current.lineOut = gameData.current.depth * (1 + (activeCur.factor / jig.weight));
        }
      }

      if (demo === 'idle' && state === 'FIGHTING') {
        const fish = gameData.current.activeFish!;
        const wasRunning = gameData.current.runTimer > 0;

        if (wasRunning) {
          gameData.current.runTimer -= dt;
        } else if (gameData.current.runsRemaining > 0 && gameData.current.depth < fish.hookDepth - 3 && Math.random() < fish.reRunChance * dt) {
          gameData.current.runTimer = fish.runFramesEff * 0.7;
          gameData.current.runsRemaining -= 1;
        }
        running = gameData.current.runTimer > 0;

        if (running && !wasRunningRef.current) buzz([0, 30, 40, 30]);
        wasRunningRef.current = running;

        if (pointerHeld.current) {
          const pointerNorm = clamp((pointerX.current - W / 2) / (Math.min(W, STEER_WIDTH) / 2), -1, 1);
          gameData.current.rodX += (pointerNorm - gameData.current.rodX) * smoothFactor(0.2, dt);
        } else {
          gameData.current.rodX += (gameData.current.fishX - gameData.current.rodX) * smoothFactor(AUTO_ALIGN, dt);
        }

        const erraticChance = (running ? fish.erratic * 2 : fish.erratic) * DIFF * dt;
        if (Math.random() < erraticChance) gameData.current.fishTargetX = (Math.random() * 2) - 1;
        gameData.current.fishX += (gameData.current.fishTargetX - gameData.current.fishX) * smoothFactor(running ? 0.03 : 0.015, dt);

        const alignmentPenalty = Math.max(0, Math.abs(gameData.current.fishX - gameData.current.rodX) - ALIGN_ZONE);
        let tensionDelta = 0;
        let depthDelta = 0;

        if (isInteracting.current) {
          if (running) {
            tensionDelta = 1.2 * DIFF * fish.reelTensionMult;
            depthDelta = -0.012 * EASE;
          } else {
            tensionDelta = (0.15 + alignmentPenalty * 1.0 * DIFF) * fish.reelTensionMult;
            depthDelta = -fish.reelRate;
          }
        } else {
          tensionDelta = -(0.9 - fish.stamina * 0.25) * EASE + (alignmentPenalty * 0.3 * DIFF);
          if (gameData.current.tension > 20) depthDelta = running ? fish.pull * fish.runPull : fish.pull;
        }

        gameData.current.tension = clamp(gameData.current.tension + tensionDelta * dt, 0, 100);
        // A fish on the bottom keeps running along it: line still goes out, and has to be won
        // back before the fish comes up.
        const reach = gameData.current.depth + gameData.current.away + depthDelta * dt;
        gameData.current.depth = Math.min(reach, seabed);
        gameData.current.away = Math.max(0, reach - seabed);
        gameData.current.lineOut = reach * (1 + (activeCur.factor / jig.weight));

        if (gameData.current.tension >= 100) {
          buzz(150);
          setSnapReason({ key: running ? 'snap.midRun' : 'snap.redline', fish: fish.name });
          setGameState('SNAPPED'); return;
        }
        if (gameData.current.lineOut >= MAX_LINE) {
          buzz(150);
          setSnapReason({ key: 'snap.spooled', fish: fish.name });
          setGameState('SNAPPED'); return;
        }
        if (gameData.current.tension <= 0 && !isInteracting.current && gameData.current.depth > 10) {
          setGameState('ESCAPED'); return;
        }
        if (gameData.current.depth <= 0) {
          buzz([0, 40, 50, 40, 50, 80]);
          setCaughtFish(fish);
          setGameState('CAUGHT'); return;
        }
      }

      const showFight = state === 'FIGHTING' || demo === 'fight' || demo === 'run';

      if (depthTextRef.current) depthTextRef.current.innerText = gameData.current.depth.toFixed(1);
      if (depthMarkerRef.current) { depthMarkerRef.current.style.top = `${clamp(gameData.current.depth / seabed, 0, 1) * 100}%`; }
      if (spoolTextRef.current) spoolTextRef.current.innerText = gameData.current.lineOut.toFixed(0);

      if (spoolBarRef.current) {
        const pct = clamp((gameData.current.lineOut / MAX_LINE) * 100, 0, 100);
        spoolBarRef.current.style.width = `${pct}%`;
        const tier = pct > 90 ? 'danger' : pct > 70 ? 'warn' : 'ok';
        if (spoolTierRef.current !== tier) {
          spoolTierRef.current = tier;
          spoolBarRef.current.style.backgroundColor = tier === 'danger' ? '#FF3B47' : tier === 'warn' ? '#FFB020' : '#3DDC97';
        }
      }
      if (spoolWarnRef.current) spoolWarnRef.current.style.opacity = isMaxLine ? '1' : '0';

      if (showFight) {
        const t = gameData.current.tension;
        if (tensionBarRef.current) {
          tensionBarRef.current.style.width = `${clamp(t, 0, 100)}%`;
          const tier = t > 85 ? 'danger' : t > 55 ? 'warn' : 'ok';
          if (tensionTierRef.current !== tier) {
            tensionTierRef.current = tier;
            tensionBarRef.current.style.backgroundColor = tier === 'danger' ? '#FF3B47' : tier === 'warn' ? '#FFB020' : '#3DDC97';
            tensionBarRef.current.style.boxShadow = tier === 'danger' ? '0 0 12px #FF3B47' : 'none';
          }
        }
        if (tensionTextRef.current) tensionTextRef.current.innerText = `${Math.round(t)}%`;

        const fx = clamp((gameData.current.fishX + 1) / 2, 0, 1) * 100;
        const rx = clamp((gameData.current.rodX + 1) / 2, 0, 1) * 100;
        if (alignFishRef.current) alignFishRef.current.style.left = `${fx}%`;
        if (alignRodRef.current) alignRodRef.current.style.left = `${rx}%`;
        if (alignGapRef.current) {
          // Red only from the end of the tablet out to the rod.
          const edge = fx + Math.sign(rx - fx) * Math.min(Math.abs(rx - fx), ALIGN_ZONE * 50);
          alignGapRef.current.style.left = `${Math.min(edge, rx)}%`;
          alignGapRef.current.style.width = `${Math.abs(edge - rx)}%`;
        }
        const gap = Math.abs(gameData.current.fishX - gameData.current.rodX);
        const aTier = gap > 0.55 ? 'wide' : gap > ALIGN_ZONE ? 'off' : 'on';
        if (alignTierRef.current !== aTier && alignTextRef.current) {
          alignTierRef.current = aTier;
          alignTextRef.current.innerText = translate(langRef.current, aTier === 'wide' ? 'align.wide' : aTier === 'off' ? 'align.off' : 'align.on');
          alignTextRef.current.style.color = aTier === 'wide' ? '#FF3B47' : aTier === 'off' ? '#FFB020' : '#3DDC97';
        }
      }

      if (runBandRef.current) runBandRef.current.style.opacity = running ? '1' : '0';
      if (hookTimerBarRef.current && state === 'FISH_ON') {
        hookTimerBarRef.current.style.width = `${Math.max(0, (gameData.current.hookWindowTimer / HOOK_WINDOW_FRAMES) * 100)}%`;
      }

      const mode: SceneMode =
        demo === 'drop' ? 'sink'
        : demo === 'hookset' ? 'strike'
        : showFight ? 'fight'
        : state === 'COVER' ? 'cover'
        : state === 'DROPPING' || state === 'BOTTOM' ? 'sink'
        : state === 'FISH_ON' ? 'strike'
        : state === 'CAUGHT' ? 'landed'
        : state === 'SNAPPED' || state === 'ESCAPED' ? 'lost'
        : 'surface';

      drawScene(ctx, {
        W, H, now, dt, reducedMotion, mode, running,
        hour: mode === 'cover' ? 8.5 : ((Date.now() / 3600000) + 8) % 24, // a bright morning on the cover, then Malaysia time (UTC+8)
        place: mode === 'cover' ? DEEP_SEA : placeRef.current,
        depth: gameData.current.depth,
        tension: gameData.current.tension,
        fishX: gameData.current.fishX,
        rodX: gameData.current.rodX,
        lifting: isInteracting.current,
        spoolEmpty: isMaxLine,
        currentFactor: activeCur.factor,
        jigWeight: jig.weight,
        jigStyle: jigStyleRef.current,
        dart: techniqueRef.current?.dart ?? 0.035,
        fish: demo !== 'idle' ? DEMO_FISH : gameData.current.activeFish,
      });

      playSound.update({
        on: demo === 'idle' && state !== 'COVER' && state !== 'MAP' && state !== 'SETUP',
        mode, running,
        depth: gameData.current.depth,
        reeling: isInteracting.current,
        tension: gameData.current.tension,
      });
    };

    animationFrameId.current = requestAnimationFrame(render);
    return () => {
      if (animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
      playSound.dispose();
    };
  }, [triggerBite, resetDrop, setGameState, techniqueReader]);

  useEffect(() => { loadClick(); }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const gameState = gameStateRef.current; // as of this tap, not the last render
    if (tutorialOpen || gameState === 'COVER' || gameState === 'MAP') return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = e.currentTarget.getBoundingClientRect();
    pointerX.current = e.clientX - rect.left;
    pointerHeld.current = true;

    if (gameState === 'READY') {
      setGameState('DROPPING');
      if (Math.random() <= 0.05) dropBiteDepth.current = place.depth * (0.1 + Math.random() * 0.73);
      return;
    }
    if (gameState === 'DROPPING' || gameState === 'BOTTOM') {
      isInteracting.current = true;
      hasJigged.current = true;
    }
    if (gameState === 'FISH_ON') {
      buzz(15);
      const next = hookSets + 1;
      setHookSets(next);
      if (next >= 3) {
        const fish = gameData.current.activeFish!;
        gameData.current.runTimer = fish.runFramesEff;
        gameData.current.runsRemaining = fish.runBudget;
        wasRunningRef.current = true;
        setGameState('FIGHTING');
        setHookSets(0);
      }
      return;
    }
    if (gameState === 'FIGHTING') isInteracting.current = true;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (gameState !== 'FIGHTING' || tutorialOpen) return;
    const rect = e.currentTarget.getBoundingClientRect();
    pointerX.current = e.clientX - rect.left;
    pointerHeld.current = true;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    try { e.currentTarget.releasePointerCapture(e.pointerId); } catch { /* already gone */ }
    isInteracting.current = false;
    if (e.pointerType !== 'mouse') pointerHeld.current = false;
  };

  const inPlay = gameState === 'READY' || gameState === 'DROPPING' || gameState === 'BOTTOM' || gameState === 'FIGHTING' || gameState === 'FISH_ON';
  const hudVisible = inPlay || tutorialOpen;
  const docked = gameState === 'COVER' || gameState === 'MAP' || gameState === 'SETUP';
  const caughtTier = caughtFish && rate(caughtFish.weightKg, caughtFish);
  const catchRibbon = caughtFish && ribbonFor(caughtFish.weightKg, catchStats);
  const menuVisible = (docked || hub !== null) && !tutorialOpen;
  const showFightGauges = gameState === 'FIGHTING' || demoFight;
  const showHookset = gameState === 'FISH_ON' || demoMode === 'hookset';
  const hookPips = demoMode === 'hookset' ? demoHookSets : hookSets;
  const captionAtBottom = !spotRect || (spotRect.top + spotRect.height) < dims.current.h * 0.55;

  const tickStep = place.depth > 100 ? 100 : place.depth > 50 ? 20 : 10; // metres between the numbers
  const ticks = Array.from({ length: Math.floor(place.depth / (tickStep / 2)) + 1 }, (_, i) => (i * tickStep) / 2);
  const setSpot = (key: SpotKey) => (el: HTMLDivElement | null) => { spotEls.current[key] = el; };

  return (
    <div
      ref={rootRef}
      onPointerDownCapture={(e) => { if (e.button === 0 && isLiveButton(e.target)) playClick(); }}
      onPointerUpCapture={unlockSound}
      onClickCapture={(e) => { if (e.detail === 0 && isLiveButton(e.target)) playClick(); }} // keyboard presses
      className={
        fitScreen
          ? "fixed inset-0 z-50 flex items-stretch justify-center bg-[#05070A] text-[#E6EDF3] select-none overflow-hidden"
          : "flex w-full flex-col items-center justify-center bg-[#05070A] px-2 py-1 text-[#E6EDF3] select-none"
      }
      style={{ touchAction: 'none', overscrollBehavior: 'none' }}
    >
      <style>{`
        .fs-label { font-family: ui-sans-serif, system-ui, -apple-system, sans-serif; font-size: 9px; font-weight: 700; letter-spacing: .2em; text-transform: uppercase; color: #7C8B9C; line-height: 1; }
        .fs-num { font-family: ui-monospace, SFMono-Regular, "JetBrains Mono", "Roboto Mono", monospace; font-variant-numeric: tabular-nums; letter-spacing: -.02em; }
        /* Readings sit straight on the scene, so they carry their own shadow to stay legible. */
        .fs-hud .fs-label { color: #fff; }
        .fs-hud .fs-label, .fs-hud .fs-num { text-shadow: 0 0 2px rgba(3,12,22,.95), 0 1px 5px rgba(3,12,22,.85); }
        .fs-hud .fs-band .fs-label { text-shadow: none; }
        .fs-btn { display: inline-flex; min-height: 48px; align-items: center; justify-content: center; gap: 9px; padding: 0 20px; border: 1px solid transparent; border-radius: 11px; font-size: 15px; font-weight: 700; line-height: 1.2; cursor: pointer; transition: background-color .18s, border-color .18s, transform .12s; }
        .fs-btn:active { transform: scale(.975); }
        .fs-btn:disabled { opacity: .5; cursor: default; }
        .fs-btn:focus-visible { outline: none; box-shadow: 0 0 0 2px #05070A, 0 0 0 4px #4DD0E1; }
        .fs-btn-go { background: #3DDC97; color: #04120C; } .fs-btn-go:hover { background: #5BE8AC; }
        .fs-btn-big { min-height: 58px; font-size: 18px; font-weight: 800; }
        .fs-btn-ghost { background: rgba(13,20,27,.82); border-color: rgba(255,255,255,.18); color: #E6EDF3; } .fs-btn-ghost:hover { border-color: rgba(255,255,255,.5); }
        .fs-btn-quiet { color: #B8C4D0; } .fs-btn-quiet:hover { background: rgba(255,255,255,.07); color: #fff; }
        .fs-btn-light { background: #fff; color: #121212; } .fs-btn-light:hover { background: #E6EDF3; }
        .fs-icon { position: absolute; z-index: 30; display: inline-flex; width: 44px; height: 44px; align-items: center; justify-content: center; border-radius: 11px; border: 1px solid rgba(255,255,255,.18); background: rgba(7,12,18,.8); color: #fff; transition: border-color .18s, transform .12s; }
        .fs-icon:hover { border-color: rgba(255,255,255,.55); } .fs-icon:active { transform: scale(.95); }
        .fs-icon:focus-visible { outline: none; box-shadow: 0 0 0 2px #4DD0E1; }
        @keyframes fsPing { from { transform: scale(.8); opacity: .9 } to { transform: scale(2.1); opacity: 0 } }
        .fs-ping { animation: fsPing 1.8s ease-out infinite; }
        @keyframes fsSheet { from { transform: translateY(40px); opacity: 0 } to { transform: none; opacity: 1 } }
        .fs-sheet { animation: fsSheet .26s cubic-bezier(.16,1,.3,1) both; }

        @keyframes fsBlink { 0%, 100% { opacity: 1 } 50% { opacity: .38 } }
        .fs-blink { animation: fsBlink 1.1s steps(2, end) infinite; }

        @keyframes fsUp { from { opacity: 0; transform: translateY(16px) } to { opacity: 1; transform: none } }
        .fs-up { animation: fsUp .8s cubic-bezier(.16,1,.3,1) both; }
        @keyframes fsBubbleUp { 0% { transform: translateY(0) scale(.6); opacity: 0 } 12% { opacity: .55 } 85% { opacity: .2 } 100% { transform: translateY(-460px) scale(1.15); opacity: 0 } }
        .fs-bubble { animation-name: fsBubbleUp; animation-timing-function: linear; animation-iteration-count: infinite; }
        /* Holds the result panel back until the fish has jumped, or the line has parted. */
        @keyframes fsAfter { from { opacity: 0; visibility: hidden } to { opacity: 1; visibility: visible } }
        .fs-after { animation: fsAfter .45s ease-out 1.15s both; }
        @keyframes fsPulseSoft { 0%, 100% { opacity: .45 } 50% { opacity: 1 } }
        .fs-pulse { animation: fsPulseSoft 2.4s ease-in-out infinite; }

        /* The screens between drops: the whole window on a phone, docked to its left side on a computer. */
        .fs-panel { position: absolute; inset: 0; display: flex; flex-direction: column; overflow-y: auto; padding-inline: 20px; background: linear-gradient(180deg, rgba(5,16,26,.86), rgba(4,8,13,.95) 40%); scrollbar-width: thin; scrollbar-color: #31414F transparent; }
        .fs-icon-top { top: max(.75rem, env(safe-area-inset-top)); }
        .fs-icon-second { right: 64px; }
        .fs-cover-text { padding-top: 64px; padding-bottom: calc(63px + 1.5rem + env(safe-area-inset-bottom)); }
        .fs-cover-shade { background: linear-gradient(180deg, rgba(4,9,15,0) 30%, rgba(4,9,15,0.78) 56%, rgba(4,9,15,0.96) 100%); }
        @media (min-width: 1024px) and (min-aspect-ratio: 11/10) and (pointer: fine) {
          .fs-label { font-size: 11px; letter-spacing: .16em; }
          .fs-panel { right: auto; width: 460px; padding-inline: 32px; border-right: 1px solid #1C2733; }
          .fs-icon-top { top: 20px; }
          .fs-icon-second { right: 76px; }
          .fs-cover-text { padding-top: 76px; padding-bottom: 24px; }
          .fs-cover-shade { background: linear-gradient(90deg, rgba(4,9,15,.94) 0%, rgba(4,9,15,.8) 30%, rgba(4,9,15,0) 62%); }
        }

        @media (prefers-reduced-motion: reduce) {
          .fs-blink, .fs-bubble, .fs-pulse, .fs-ping { animation: none }
          .fs-up, .fs-sheet { animation-duration: .01ms }
          .fs-btn, .fs-icon { transition: none }
          .fs-after { animation-delay: 0s; animation-duration: .01ms }
        }
      `}</style>

      <div
        ref={frameRef}
        className={
          fitScreen
            ? "relative h-full w-full max-w-[600px] desk:max-w-none overflow-hidden bg-[#05070A] border-x border-[#1C2733] desk:border-x-0"
            : "relative w-[min(560px,calc(100vw-1.5rem))] h-[min(775px,calc(100dvh-4.5rem))] desk:w-[min(1360px,calc(100vw-4rem))] desk:h-[min(820px,calc(100dvh-8.5rem))] overflow-hidden bg-[#05070A] rounded-[22px] border border-[#1C2733] shadow-[0_20px_60px_rgba(0,0,0,0.55)]"
        }
      >
        {hudVisible && (
          <div className="absolute inset-0 z-10 pointer-events-none">
            <div className="fs-hud absolute inset-x-0 top-0" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
              <div className="h-[3px] w-full">
                <div ref={spoolBarRef} className="h-full w-0 bg-[#3DDC97] transition-[width] duration-75" />
              </div>

              <div className="flex items-center justify-between px-3 py-2 desk:px-6 desk:py-4">
                <div ref={setSpot('line')} className="flex items-baseline gap-2">
                  <span className="fs-label">{t('hud.line')}</span>
                  <span className="fs-num text-[15px] desk:text-[22px] font-semibold text-[#E6EDF3]">
                    <span ref={spoolTextRef}>0</span>
                    <span className="text-white/80"> / {MAX_LINE} m</span>
                  </span>
                </div>

                {gameState === 'FIGHTING' && encounter ? (
                  <div className="flex items-center gap-2">
                    <span className="w-[7px] h-[7px] rounded-full bg-[#FF3B47] fs-blink" />
                    <span className="fs-label">{t('hud.unknownTarget')}</span>
                  </div>
                ) : (
                  <div ref={setSpot('tide')} className="flex items-center gap-2">
                    <span className="fs-num text-[11px] desk:text-[15px] text-white/90">{localTime}</span>
                    <span className="w-[5px] h-[5px] rounded-full" style={{ backgroundColor: activeCurrent.hex }} />
                    <span className="fs-label">{tideShort(lang, activeCurrent)}</span>
                  </div>
                )}
              </div>

              {showFightGauges && (
                <div ref={setSpot('tension')} className="px-3 pb-2.5 desk:mx-auto desk:-mt-9 desk:w-[600px] desk:px-0">
                  <div className="flex items-baseline justify-between mb-1.5">
                    <span className="fs-label">{t('hud.dragLoad')}</span>
                    <span ref={tensionTextRef} className="fs-num text-[13px] font-semibold text-[#E6EDF3]">0%</span>
                  </div>
                  <div className="relative h-[14px] bg-[#0A1017]/80 overflow-hidden">
                    <div ref={tensionBarRef} className="h-full w-0 bg-[#3DDC97]" />
                    <div className="absolute inset-0" style={{ backgroundImage: 'repeating-linear-gradient(90deg, rgba(0,0,0,0) 0 5px, #0D141B 5px 7px)' }} />
                    <div className="absolute inset-y-0 right-0 w-[15%] border-l border-[#FF3B47]/70 bg-[#FF3B47]/10" />
                  </div>
                </div>
              )}

              {showFightGauges && (
                <div ref={setSpot('align')} className="px-3 pb-2.5 desk:mx-auto desk:w-[600px] desk:px-0">
                  <div className="flex items-baseline justify-between mb-1.5">
                    <span className="fs-label">{t('hud.rodFish')}</span>
                    <span ref={alignTextRef} className="fs-label bg-[#0A1017]/80 px-1.5 py-[3px]" style={{ color: '#3DDC97' }}>{t('align.on')}</span>
                  </div>
                  <div className="relative h-[22px] bg-[#0A1017]/80 border border-white/25 overflow-hidden">
                    <div className="absolute left-1/2 inset-y-0 w-px bg-[#1C2733]" />
                    <div ref={alignGapRef} className="absolute inset-y-0 bg-[#FF3B47]/18" style={{ left: '50%', width: '0%' }} />
                    <div ref={alignFishRef} className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2" style={{ left: '50%', width: `${ALIGN_ZONE * 100}%` }}>
                      <div className="w-full h-[10px] rounded-full bg-[#4DD0E1]" />
                    </div>
                    <div ref={alignRodRef} className="absolute top-0 bottom-0 -translate-x-1/2 w-[2px] bg-[#E6EDF3]" style={{ left: '50%' }} />
                  </div>
                </div>
              )}

              <div ref={(el) => { runBandRef.current = el; spotEls.current.run = el; }} className="fs-band flex items-center justify-between px-3 py-[7px] desk:mx-auto desk:w-[600px] bg-[#FFB020] opacity-0 transition-opacity duration-150">
                <span className="fs-label !text-[#0D141B] fs-blink">&#9666;&#9666; {t('hud.fishRunning')}</span>
                <span className="fs-label !text-[#0D141B]/70">{t('hud.letGo')}</span>
              </div>
            </div>

            <div ref={setSpot('depth')} className="absolute left-3 top-[36%] bottom-[13%] w-[52px] desk:left-6 desk:top-[20%] desk:bottom-[8%] desk:w-[96px]">
              <div className="relative h-full">
                <div className="absolute left-0 inset-y-0 w-px bg-white/35" />
                {ticks.map((d) => (
                  <div key={d} className="absolute left-0 -translate-y-1/2 flex items-center gap-1.5" style={{ top: `${(d / place.depth) * 100}%` }}>
                    <div className={d % tickStep === 0 ? "w-[10px] h-px bg-white/60" : "w-[5px] h-px bg-white/35"} />
                    {d % tickStep === 0 && <span className="fs-num text-[10px] desk:text-[12px] text-white/80 [text-shadow:0_1px_3px_rgba(0,0,0,.8)]">{d}</span>}
                  </div>
                ))}
                <div ref={depthMarkerRef} className="absolute left-0 -translate-y-1/2 flex items-center gap-1.5" style={{ top: '0%' }}>
                  <div className="w-[14px] h-px bg-[#4DD0E1]" />
                  <div className="w-0 h-0 border-y-[4px] border-y-transparent border-l-[6px] border-l-[#4DD0E1]" />
                  <span className="fs-num text-[19px] desk:text-[30px] font-bold text-white leading-none [text-shadow:0_1px_4px_rgba(0,0,0,.75)]">
                    <span ref={depthTextRef}>0.0</span>
                  </span>
                  <span className="fs-label !text-white/80 self-end pb-[2px]">m</span>
                </div>
              </div>
            </div>

            <div ref={spoolWarnRef} className="absolute inset-x-0 top-[46%] opacity-0 transition-opacity duration-300">
              <div className="bg-[#FF3B47]/12 border-y border-[#FF3B47]/50 py-3 px-4 flex items-center justify-between">
                <span className="fs-label !text-[#FF3B47] fs-blink">{t('hud.spoolEmpty')}</span>
                <span className="fs-label">{t('hud.jigHanging')}</span>
              </div>
            </div>

            {technique && !tutorialOpen && (gameState === 'DROPPING' || gameState === 'BOTTOM') && (
              <div role="status" className="absolute inset-x-0 top-[calc(env(safe-area-inset-top)+44px)] flex justify-center desk:top-[18px]">
                <p className="flex items-baseline gap-2 rounded-full bg-[#0A1017]/80 px-3.5 py-1.5">
                  <span className="text-[14px] font-bold text-white">{technique.name[lang]}</span>
                  <SuitsTag suits={technique.suits} lang={lang} />
                </p>
              </div>
            )}

            {showHookset && (
              <div ref={setSpot('hookset')} className="absolute inset-x-0 top-[40%] flex flex-col items-center desk:top-[16%]">
                <div className="bg-[#0D141B]/95 border border-[#3DDC97]/40 px-5 py-4 flex flex-col items-center gap-3 shadow-[0_0_40px_rgba(61,220,151,0.15)]">
                  <span className="fs-label !text-[#3DDC97] fs-blink">{t('hud.fishOn')}</span>
                  <div className="flex gap-2.5">
                    {[1, 2, 3].map((n) => (
                      <div key={n} className={`w-7 h-[6px] transition-colors duration-150 ${hookPips >= n ? 'bg-[#3DDC97]' : 'bg-[#1C2733]'}`} />
                    ))}
                  </div>
                  <div className="w-[168px] h-[2px] bg-[#111A22]">
                    <div ref={hookTimerBarRef} className="h-full w-full bg-[#3DDC97]" />
                  </div>
                  <span className="fs-num text-[15px] font-bold text-[#E6EDF3]">{t('hud.tap3')}</span>
                </div>
              </div>
            )}

            {gameState === 'READY' && !tutorialOpen && (
              <div className="absolute inset-x-0 bottom-[14%] flex flex-col items-center gap-5">
                <span className="fs-pulse text-[17px] font-bold text-white [text-shadow:0_1px_8px_rgba(3,12,22,.9)]">{t('ready.tapWater')}</span>
                <div className="flex items-center gap-2 pointer-events-auto">
                  <button type="button" className="fs-btn fs-btn-ghost" onPointerDown={(e) => { e.stopPropagation(); resetDrop(); }} onClick={(e) => { if (e.detail === 0) resetDrop(); }}>
                    {t('ready.changeJig')}
                  </button>
                  <button type="button" className="fs-btn fs-btn-ghost" onPointerDown={(e) => { e.stopPropagation(); openTutorial(); }} onClick={(e) => { if (e.detail === 0) openTutorial(); }}>
                    {t('howToPlay')}
                  </button>
                </div>
              </div>
            )}

            {/* Retrieve: reeling all the way up from a deep drop takes a long hold, so this
                does what reaching the surface does (resetDrop) straight away. Only while the
                jig is sinking or on the bottom, never once a fish is on. onPointerDown keeps
                the tap from also counting as a tap on the water; onClick covers keyboards. */}
            {/* The tutorial's Retrieve step shows it too, inert, so the highlight has
                something to frame without resetting the game mid-tutorial. */}
            {(((gameState === 'DROPPING' || gameState === 'BOTTOM') && !tutorialOpen) || (tutorialOpen && step.spot === 'retrieve')) && (
              <div ref={setSpot('retrieve')} className={`absolute right-4 bottom-[5%] desk:right-6 ${tutorialOpen ? 'pointer-events-none' : 'pointer-events-auto'}`}>
                <button
                  type="button"
                  aria-label={t('retrieve.aria')}
                  tabIndex={tutorialOpen ? -1 : undefined}
                  aria-hidden={tutorialOpen || undefined}
                  className="fs-btn fs-btn-ghost"
                  onPointerDown={(e) => { e.stopPropagation(); if (!tutorialOpen) resetDrop(); }}
                  onClick={() => { if (!tutorialOpen) resetDrop(); }}
                >
                  <span aria-hidden="true">&#8593;</span> {t('retrieve.label')}
                </button>
              </div>
            )}
          </div>
        )}

        {/* --- ANIMATED COVER / ATTRACT SCREEN --- */}
        {gameState === 'COVER' && !hub && (
          <div className="absolute inset-0 z-20 overflow-hidden">
            {/* The live scene plays behind; this only darkens it under the title and buttons. */}
            <div className="fs-cover-shade absolute inset-0" />

            <div className="absolute inset-0">
              {COVER_BUBBLES.map((b, i) => (
                <span
                  key={i}
                  className="fs-bubble absolute bottom-0 rounded-full bg-[#4DD0E1]/35"
                  style={{ left: b.left, width: b.size, height: b.size, animationDelay: `${b.delay}s`, animationDuration: `${b.dur}s` }}
                />
              ))}
            </div>

            <div className="absolute inset-0 flex flex-col items-center justify-end px-6 fs-cover-text desk:right-auto desk:w-[min(560px,50%)] desk:items-start desk:justify-center desk:pl-16 desk:pr-0">
              {/* The logo's space gives way to the buttons on a short screen; the logo fills 85% of it. */}
              <h2 className="fs-up flex min-h-0 w-full shrink grow-0 basis-[330px] items-end desk:basis-[380px]" style={{ animationDelay: '.18s' }}>
                {/* eslint-disable-next-line @next/next/no-img-element -- resized by Cloudinary */}
                <img {...cloudinaryImage(GAME_LOGO, { sizes: '325px', widths: GAME_LOGO_WIDTHS })} alt="Jigging Master" fetchPriority="high" draggable={false} className="h-[85%] w-full object-contain drop-shadow-[0_8px_24px_rgba(0,0,0,0.6)] desk:object-left" />
              </h2>

              <p className="fs-up mt-3 shrink-0 text-center text-[16px] font-medium leading-snug text-[#D3DDE6] desk:mt-4 desk:text-left desk:text-[20px]" style={{ animationDelay: '.32s' }}>
                {t('cover.line1')} {t('cover.line2')}
              </p>

              <div className="fs-up mt-4 flex w-full max-w-[340px] shrink-0 flex-col gap-2.5 desk:mt-6 desk:max-w-[460px] desk:flex-row" style={{ animationDelay: '.46s' }}>
                <button type="button" onClick={leaveCover} className="fs-btn fs-btn-go fs-btn-big desk:flex-1">
                  {t('cover.start')}<ArrowRight aria-hidden="true" className="h-5 w-5" />
                </button>
                <button type="button" onClick={coverToTutorial} className="fs-btn fs-btn-ghost desk:!min-h-[58px]">
                  <CircleHelp aria-hidden="true" className="h-[18px] w-[18px]" />{t('howToPlay')}
                </button>
              </div>

              {SCORES_ONLINE && (
                <div className="fs-up mt-2.5 w-full max-w-[340px] shrink-0 desk:max-w-[460px]" style={{ animationDelay: '.52s' }}>
                  {account.checking ? (
                    <div aria-hidden="true" className="min-h-[48px]" /> // holds the space, so the buttons above don't jump
                  ) : !user ? (
                    <button type="button" onClick={account.onLogin} className="fs-btn fs-btn-light w-full">
                      <GoogleMark />{t('auth.google')}
                    </button>
                  ) : hasProfile ? (
                    <button type="button" onClick={() => openHub('profile')} className="fs-btn fs-btn-ghost w-full">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      {avatarSrc(profile?.avatarUrl) && <img src={avatarSrc(profile?.avatarUrl)} alt="" className="h-[28px] w-[28px] rounded-full object-cover" />}
                      {t('cover.playingAs', { name: playerName })}
                    </button>
                  ) : (
                    <button type="button" onClick={() => { setHub('profile'); setEditingProfile(true); }} className="fs-btn fs-btn-ghost w-full">
                      {t('auth.completeProfile')}
                    </button>
                  )}
                  {account.message?.bad && <p role="alert" className="mt-2 text-center text-[14px] font-semibold text-[#FF7A83] desk:text-left">{t(account.message.key)}</p>}
                </div>
              )}

              <p className="fs-up mt-4 shrink-0 text-center text-[13px] text-[#B8C4D0] desk:text-left desk:text-[14px]" style={{ animationDelay: '.6s' }}>{t('cover.tagline')}</p>
            </div>
          </div>
        )}

        <CoverMusic
          active={docked}
          showButton={docked && !tutorialOpen}
          frameRef={frameRef}
        />

        {menuVisible && (
          <GameNav active={hub ?? (gameState === 'COVER' ? 'home' : null)} avatarUrl={profile?.avatarUrl} onHome={backToCover} onOpen={openHub} />
        )}

        {/* Next to the sound button: full screen, or close while the menu's pages are open. */}
        {menuVisible && (
          <button
            type="button"
            onClick={hub ? closeHub : toggleFitScreen}
            aria-label={hub ? t('nav.close') : fitScreen ? t('fit.exit') : t('fit.enter')}
            title={hub ? t('nav.close') : fitScreen ? t('fit.exit') : t('fit.enter')}
            className={`fs-icon fs-icon-top ${docked ? 'fs-icon-second' : 'right-3 desk:right-6'}`}
          >
            {hub ? <X aria-hidden="true" className="h-5 w-5" /> : fitScreen ? <Minimize aria-hidden="true" className="h-[18px] w-[18px]" /> : <Maximize aria-hidden="true" className="h-[18px] w-[18px]" />}
          </button>
        )}

        {hub && (
          <GameHub
            tab={hub}
            account={account}
            species={FISH_SPECIES}
            editing={editingProfile}
            onEditing={setEditingProfile}
            onClose={closeHub}
            onOpen={openHub}
          />
        )}

        {gameState === 'MAP' && !hub && <GameMap place={place} onChoose={choosePlace} onGo={() => setGameState('SETUP')} />}

        {gameState === 'SETUP' && !hub && !tutorialOpen && (
          <div className="fs-panel z-20 pt-[calc(64px+env(safe-area-inset-top))] pb-[calc(63px+1rem+env(safe-area-inset-bottom))] desk:pt-[84px] desk:pb-6">
            <div className="mx-auto my-auto w-full max-w-[380px]">
              <div className="flex items-end justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[14px] text-[#B8C4D0]">{place.area[lang]}</p>
                  <h2 className="text-[26px] font-extrabold leading-tight tracking-tight text-white">{place.name[lang]}</h2>
                </div>
                <button type="button" onClick={() => setGameState('MAP')} className="fs-btn fs-btn-ghost shrink-0 !min-h-[44px] !px-3.5"><MapPin aria-hidden="true" className="h-[17px] w-[17px]" />{t('setup.changePlace')}</button>
              </div>

              <div className="mt-3 flex items-center justify-between gap-4 rounded-[14px] border border-[#1C2733] bg-[#0D141B] px-4 py-2.5 desk:mt-4 desk:py-3">
                <div className="min-w-0">
                  <p className="text-[15px] font-bold text-white">{tideName(lang, activeCurrent)}</p>
                  <p className="mt-0.5 text-[13px] text-[#9AA9B8]"><span className="fs-num">{localTime}</span> &middot; {moonLabel(lang, moonPhase)}</p>
                </div>
                {/* Current strength: one, two or three bars. */}
                <div aria-hidden="true" className="flex h-[26px] items-end gap-1">
                  {CURRENTS.map((c, i) => (
                    <span key={c.short} className="w-[7px] rounded-full" style={{ height: 10 + i * 8, backgroundColor: i <= CURRENTS.findIndex((x) => x.short === activeCurrent.short) ? activeCurrent.hex : '#263542' }} />
                  ))}
                </div>
              </div>

              <div className="mt-4 flex items-baseline justify-between gap-3 desk:mt-3">
                <h3 id="jig-style-label" className="text-[15px] font-bold text-white">{t('setup.jigStyle')}</h3>
                <SuitsTag suits={jigStyle.suits} lang={lang} />
              </div>
              <p aria-live="polite" className="mb-2.5 mt-1 text-[13px] leading-relaxed text-[#9AA9B8]">{jigStyle.about[lang]}</p>
              <div role="group" aria-labelledby="jig-style-label" className="grid grid-cols-5 gap-1.5">
                {JIG_STYLES.map((style) => {
                  const on = jigStyle.id === style.id;
                  return (
                    <button
                      key={style.id}
                      type="button"
                      aria-pressed={on}
                      onClick={() => setJigStyle(style)}
                      className={`flex flex-col items-center rounded-[12px] border pb-2 pt-2 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4DD0E1] focus-visible:ring-offset-2 focus-visible:ring-offset-[#05070A] ${on ? 'border-[#4DD0E1] bg-[#4DD0E1]/12' : 'border-[#1C2733] bg-[#0D141B] hover:border-[#4A5A69]'}`}
                    >
                      <span aria-hidden="true" className="flex w-full justify-center"><JigFallIcon style={style} on={on} /></span>
                      <span className={`mt-1.5 whitespace-nowrap text-[12px] font-bold leading-none ${on ? 'text-white' : 'text-[#B8C4D0]'}`}>{style.name[lang]}</span>
                    </button>
                  );
                })}
              </div>

              <h3 id="jig-label" className="mt-4 desk:mt-3 text-[15px] font-bold text-white">{t('setup.jigWeight')}</h3>
              <p className="mb-3 mt-1 text-[13px] leading-relaxed text-[#9AA9B8]">{t('setup.jigHelp')}</p>
              <div role="group" aria-labelledby="jig-label" className="mb-4 grid grid-cols-4 gap-2 desk:mb-3">
                {JIGS.map((jig, i) => {
                  const on = selectedJig.weight === jig.weight;
                  return (
                    <button
                      key={jig.weight}
                      type="button"
                      aria-pressed={on}
                      onClick={() => setSelectedJig(jig)}
                      className={`flex flex-col items-center rounded-[14px] border pb-2.5 pt-3 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4DD0E1] focus-visible:ring-offset-2 focus-visible:ring-offset-[#05070A] ${on ? 'border-[#4DD0E1] bg-[#4DD0E1]/12' : 'border-[#1C2733] bg-[#0D141B] hover:border-[#4A5A69]'}`}
                    >
                      <span aria-hidden="true" className="mb-2 hidden h-[48px] items-center desk:flex"><JigIcon style={jigStyle} size={22 + i * 5} /></span>
                      <span className="fs-num text-[16px] font-bold leading-none text-white">{jig.weight}g</span>
                      <span className={`fs-num mt-1.5 text-[12px] leading-none ${on ? 'text-[#4DD0E1]' : 'text-[#9AA9B8]'}`}>{jig.label}</span>
                    </button>
                  );
                })}
              </div>

              <button type="button" onClick={() => setGameState('READY')} className="fs-btn fs-btn-go fs-btn-big w-full">{t('setup.board')}<ArrowRight aria-hidden="true" className="h-5 w-5" /></button>
              <button type="button" onClick={openTutorial} className="fs-btn fs-btn-quiet mt-1.5 w-full"><CircleHelp aria-hidden="true" className="h-[18px] w-[18px]" />{t('howToPlay')}</button>
            </div>
          </div>
        )}

        {gameState === 'CAUGHT' && caughtFish && (
          <div inert={hub !== null} className="fs-after fs-panel z-20 py-[max(1.25rem,env(safe-area-inset-top))]">
            <div className="mx-auto my-auto w-full max-w-[380px]">
              <p className="flex items-center gap-2 text-[14px] font-bold text-[#3DDC97]">
                {t('result.landed')}
                {catchRibbon && <span className="rounded-full bg-[#FFC21A] px-2.5 py-1 text-[12px] leading-none text-[#121212]">{t(catchRibbon === 'record' ? 'card.newRecord' : catchRibbon === 'pb' ? 'card.pb' : 'card.first')}</span>}
              </p>
              <h3 className="mt-1.5 text-[30px] font-extrabold leading-[1.05] tracking-tight text-white">{caughtFish.name}</h3>
              <div className="mb-4 mt-2.5 flex items-center gap-2.5">
                <span aria-hidden="true" className="flex gap-0.5">
                  {TIERS.map((x) => <Star key={x.id} className="h-[18px] w-[18px] fill-current" style={{ color: x.stars <= caughtTier!.stars ? TIER_COLORS[caughtTier!.id].light : '#33434F' }} />)}
                </span>
                <span className="text-[14px] font-bold" style={{ color: TIER_COLORS[caughtTier!.id].light }}>{t(`tier.${caughtTier!.id}`)}</span>
                <span className="text-[13px] text-[#9AA9B8]">{archetypeLabel(lang, caughtFish.archetype)}</span>
              </div>

              <div className="mb-4 grid grid-cols-[1.35fr_1fr] rounded-[14px] border border-[#1C2733] bg-[#0D141B]">
                <div className="px-4 py-3">
                  <p className="text-[13px] text-[#9AA9B8]">{t('result.weight')}</p>
                  <p className="fs-num mt-0.5 text-[28px] font-bold leading-tight text-white">{kg3(caughtFish.weightKg)}<span className="text-[14px] text-[#9AA9B8]"> kg</span></p>
                </div>
                <div className="border-l border-[#1C2733] px-4 py-3">
                  <p className="text-[13px] text-[#9AA9B8]">{t('result.hookedAt')}</p>
                  <p className="fs-num mt-0.5 text-[28px] font-bold leading-tight text-white">{caughtFish.hookDepth.toFixed(0)}<span className="text-[14px] text-[#9AA9B8]"> m</span></p>
                </div>
              </div>

              <div className="mb-4 flex flex-col gap-2.5">
                <StatRow label="Power" value={caughtFish.pullStr / 0.09} color={accentOf(caughtFish)} />
                <StatRow label="Agility" value={caughtFish.erratic / 0.18} color={accentOf(caughtFish)} />
                <StatRow label="Aggression" value={caughtFish.aggression} color={accentOf(caughtFish)} />
                <StatRow label="Stamina" value={caughtFish.stamina} color={accentOf(caughtFish)} />
              </div>

              <div className="mb-3 flex items-center justify-between border-t border-[#1C2733] pt-3">
                <span className="text-[13px] text-[#9AA9B8]">{difficultyText(lang, caughtFish.stars)}</span>
                <span className="text-[13px]" style={{ color: starHex(caughtFish.stars) }}><Stars n={caughtFish.stars} /></span>
              </div>

              {/* Dynamic Leaderboard Status Indicator */}
              <div className="mb-4 text-[14px] font-semibold">
                {saveStatus === 'saving' && <p className="text-[#FFB020]">{t('save.saving')}</p>}
                {saveStatus === 'saved' && <p className="text-[#3DDC97]">{t('save.saved')}</p>}
                {saveStatus === 'error' && <p className="text-[#FF7A83]">{t('save.error')}</p>}
                {!SCORES_ONLINE && (
                  <p className="font-normal text-[#9AA9B8]">{t('save.offline')}</p>
                )}
                {saveStatus === 'idle' && !user && SCORES_ONLINE && (
                  <button
                    onClick={() => {
                      // The Google redirect reloads the page, so hold this catch to post afterwards.
                      try {
                        sessionStorage.setItem(PENDING_CATCH_KEY, JSON.stringify({
                          species: caughtFish.name,
                          weight_kg: Number(caughtFish.weightKg.toFixed(3)),
                          depth_m: caughtFish.hookDepth,
                        }));
                      } catch { /* storage unavailable: the catch just isn't carried over */ }
                      account.onLogin();
                    }}
                    className="min-h-[44px] text-left text-[#4DD0E1] underline underline-offset-4"
                  >
                    {t('save.login')}
                  </button>
                )}
                {/* Signed in without a profile: once it's saved, this catch posts automatically. */}
                {saveStatus === 'idle' && user && !hasProfile && SCORES_ONLINE && (
                  <button onClick={() => { setHub('profile'); setEditingProfile(true); }} className="min-h-[44px] text-left text-[#4DD0E1] underline underline-offset-4">
                    {t('save.profile')}
                  </button>
                )}
              </div>

              <button type="button" onClick={generateConditions} className="fs-btn fs-btn-go fs-btn-big w-full">{t('result.dropAgain')}</button>
              <div className="mt-2.5 grid grid-cols-2 gap-2.5">
                <button type="button" onClick={() => setCardOpen(true)} disabled={saveStatus === 'saving'} className="fs-btn fs-btn-ghost !px-3">{t('card.view')}</button>
                <button type="button" onClick={() => openHub('log')} disabled={saveStatus === 'saving'} className="fs-btn fs-btn-ghost !px-3"><BookOpen aria-hidden="true" className="h-[18px] w-[18px]" />{t('nav.log')}</button>
              </div>
            </div>
          </div>
        )}

        {cardOpen && gameState === 'CAUGHT' && caughtFish && (
          <CatchCardDialog
            inFrame
            onClose={() => setCardOpen(false)}
            card={{
              species: { ...caughtFish, no: FISH_SPECIES.findIndex(f => f.name === caughtFish.name) + 1 },
              weightKg: caughtFish.weightKg,
              depthM: caughtFish.hookDepth,
              angler: playerName || t('card.guest'),
              caughtAt: caughtAtRef.current,
              stats: catchStats,
              ribbon: catchRibbon,
            }}
          />
        )}

        {(gameState === 'SNAPPED' || gameState === 'ESCAPED') && (
          <div className="fs-after fs-panel z-20 py-6">
            <div className="mx-auto my-auto w-full max-w-[380px]">
              <h2 className="text-[34px] font-extrabold leading-none tracking-tight" style={{ color: gameState === 'SNAPPED' ? '#FF5A65' : '#FFB020' }}>{gameState === 'SNAPPED' ? t('lost.snappedTitle') : t('lost.escapedTitle')}</h2>
              <p className="mb-7 mt-4 text-[16px] leading-relaxed text-[#D3DDE6]">{gameState === 'SNAPPED' ? (snapReason ? t(snapReason.key, { fish: snapReason.fish ?? '' }) : '') : t('lost.escapedBody')}</p>
              <button type="button" onClick={generateConditions} className="fs-btn fs-btn-go fs-btn-big w-full">{gameState === 'SNAPPED' ? t('lost.snappedCta') : t('lost.escapedCta')}</button>
            </div>
          </div>
        )}

        {tutorialOpen && (
          <>
            <div className="absolute inset-0 z-30 cursor-pointer" onPointerDown={nextTutorial}>
              {spotRect ? <div className="absolute border border-[#FFB020] pointer-events-none transition-all duration-300 ease-out" style={{ left: spotRect.left, top: spotRect.top, width: spotRect.width, height: spotRect.height, boxShadow: '0 0 0 9999px rgba(5,7,10,0.88), 0 0 24px rgba(255,176,32,0.35)' }} /> : <div className="absolute inset-0 bg-[#05070A]/88" />}
            </div>
            <div className={`absolute inset-x-0 z-40 px-4 ${captionAtBottom ? 'bottom-0' : 'top-0'}`} style={captionAtBottom ? { paddingBottom: 'max(1rem, env(safe-area-inset-bottom))', paddingTop: '1rem' } : { paddingTop: 'max(1rem, env(safe-area-inset-top))', paddingBottom: '1rem' }}>
              <div className="rounded-[16px] bg-[#0D141B] border border-[#263542] p-4 desk:mx-auto desk:max-w-[560px] desk:p-6">
                <div className="flex items-center justify-between mb-3.5">
                  <span className="text-[14px] font-bold text-[#FFB020]">{stepText.eyebrow}</span>
                  <span className="fs-num text-[13px] text-[#9AA9B8]">{String(tutorialStep + 1).padStart(2, '0')} / {String(TUTORIAL_STEPS.length).padStart(2, '0')}</span>
                </div>
                <h3 className="text-[19px] font-bold text-[#E6EDF3] leading-[1.15] mb-2">{stepText.title}</h3>
                <p className="text-[15px] text-[#B8C4D0] leading-relaxed">{stepText.body}</p>
                {step.techniques && <TechniqueChart lang={lang} />}
                <div className="flex gap-1 my-4">{TUTORIAL_STEPS.map((_, i) => (<div key={i} className={`h-[2px] flex-1 ${i <= tutorialStep ? 'bg-[#FFB020]' : 'bg-[#1C2733]'}`} />))}</div>
                <div className="flex gap-2">
                  <button aria-disabled={tutorialStep === 0} className={`fs-btn fs-btn-ghost !px-3 ${tutorialStep === 0 ? 'opacity-30' : ''}`} onPointerDown={(e) => { e.stopPropagation(); prevTutorial(); }}>{t('tut.back')}</button>
                  <button className="fs-btn fs-btn-go flex-1 !px-3" onPointerDown={(e) => { e.stopPropagation(); nextTutorial(); }}>{tutorialStep === TUTORIAL_STEPS.length - 1 ? t('tut.start') : t('tut.next')}</button>
                  <button className="!px-3 fs-btn fs-btn-quiet" onPointerDown={(e) => { e.stopPropagation(); closeTutorial(); }}>{t('tut.skip')}</button>
                </div>
                <p className="mt-3 text-center text-[12px] text-[#9AA9B8]">{isTouch ? t('tut.hintTouch') : t('tut.hintMouse')}</p>
              </div>
            </div>
          </>
        )}

        <canvas
          ref={canvasRef}
          className="absolute inset-0 touch-none block cursor-crosshair"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onPointerOut={() => { isInteracting.current = false; }}
          onContextMenu={(e) => e.preventDefault()}
        />
      </div>
    </div>
  );
}

const gameHeroData = {
  title: "Jigging Master",
  subtitle: "The Fishyology Creative Studio",
  tagline: "Master the Ocean. Conquer the Fight.",
  image: "https://res.cloudinary.com/dub3h3elq/image/upload/v1783502920/IMG_5329-EDIT_xh673d.jpg", 
};

// --- HORIZONTAL LEADERBOARD CARD ---
function RankCard({ entry, rank }: { entry: LeaderboardEntry; rank: number }) {
  const { t } = useGameLanguage();
  const medal = rank === 1 ? '#FFB020' : rank === 2 ? '#B8C4D0' : rank === 3 ? '#C2410C' : '#31414F';
  return (
    <article className="flex w-[248px] shrink-0 items-center gap-3 border-r border-[#1C2733] bg-[#0D141B] px-4 py-3">
      <span className="fs-num w-7 shrink-0 text-center text-[15px] font-bold leading-none" style={{ color: medal }}>
        {rank}
      </span>

      {avatarSrc(entry.profiles?.avatar_url) ? (
        <img src={avatarSrc(entry.profiles?.avatar_url)} alt="" className="h-9 w-9 shrink-0 rounded-full object-cover" />
      ) : (
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#1C2733] text-[13px] font-bold text-white">
          {entry.profiles?.display_name?.charAt(0) || 'A'}
        </div>
      )}

      <div className="min-w-0 flex-1">
        <p className="truncate text-[13px] font-semibold leading-tight text-[#E6EDF3]">
          {entry.profiles?.display_name || t('lb.unknownAngler')}
        </p>
        <p className="truncate text-xs leading-tight text-[#7C8B9C]">
          {entry.species} &middot; {entry.profiles?.state || 'Malaysia'}
        </p>
        <p className="fs-num mt-1 text-[13px] font-bold leading-none text-[#4DD0E1]">
          {kg3(entry.weight_kg)}<span className="text-xs text-[#7C8B9C]"> kg</span>
        </p>
      </div>
    </article>
  );
}

// --- PODIUM CARD (top three) ---
function PodiumCard({ entry, rank }: { entry: LeaderboardEntry; rank: number }) {
  const { t } = useGameLanguage();
  const medal = rank === 1 ? '#FFB020' : rank === 2 ? '#B8C4D0' : '#C2410C';
  const name = entry.profiles?.display_name || t('lb.unknownAngler');
  return (
    <li className="flex items-center gap-4 bg-[#0D141B] px-5 py-4">
      <span className="fs-num w-8 shrink-0 text-center text-2xl font-bold leading-none" style={{ color: medal }}>
        <span className="sr-only">{t('lb.place')}</span>{rank}
      </span>

      {avatarSrc(entry.profiles?.avatar_url) ? (
        <img src={avatarSrc(entry.profiles?.avatar_url)} alt="" className="h-12 w-12 shrink-0 rounded-full object-cover" />
      ) : (
        <div aria-hidden="true" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#1C2733] text-base font-bold text-white">
          {name.charAt(0)}
        </div>
      )}

      <div className="min-w-0 flex-1">
        <p className="truncate text-base font-semibold leading-tight text-[#E6EDF3]">{name}</p>
        <p className="truncate text-xs leading-tight text-[#7C8B9C] mt-0.5">
          {entry.species} &middot; {entry.profiles?.state || 'Malaysia'}
        </p>
        <p className="fs-num mt-1.5 text-lg font-bold leading-none text-[#4DD0E1]">
          {kg3(entry.weight_kg)}<span className="text-xs text-[#7C8B9C]"> kg</span>
        </p>
      </div>
    </li>
  );
}

// --- MAIN EXPORT WITH DYNAMIC LEADERBOARD, SEASONAL CYCLES & SUPABASE AUTH ---
function GamePageContent() {
  const { t } = useGameLanguage();
  const gameRef = useRef<HTMLDivElement>(null);
  
  // Auth & Profile State
  const [user, setUser] = useState<any>(null);
  const [hasProfile, setHasProfile] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [profile, setProfile] = useState<ProfileFields | null>(null);
  // Messages are stored as keys so they follow a language switch.
  const [authError, setAuthError] = useState<GameStringKey | ''>('');
  const [authNotice, setAuthNotice] = useState<GameStringKey | ''>('');
  const [authLoading, setAuthLoading] = useState(true);

  // Leaderboard Data State
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [leaderboardLoading, setLeaderboardLoading] = useState(true);

  // SEASON DATES CONFIGURATION (all Malaysia time, UTC+8)
  // Testing phase: from 15 November to the end of 30 November. Scores are practice
  // only and the board shows them. Season 1 opens at midnight on 1 December on a fresh
  // board and closes at the last second of 31 December. Catches before the phase being
  // shown (including the original July-August run) don't appear.
  const TEST_START = '2026-11-15T00:00:00.000+08:00';
  const SEASON_START = '2026-12-01T00:00:00.000+08:00'; // Season 1 opens: December 1, 2026
  const SEASON_END = '2026-12-31T23:59:59.999+08:00';   // Season 1 closes: December 31, 2026

  type Phase = 'test' | 'season';
  const phaseNow = (): Phase => (Date.now() < Date.parse(SEASON_START) ? 'test' : 'season');
  const countdownTarget = (p: Phase) => (p === 'test' ? SEASON_START : SEASON_END);

  // Countdown State: to the start of Season 1 while testing, then to the end of the season.
  const [phase, setPhase] = useState<Phase>(phaseNow);
  const [timeLeft, setTimeLeft] = useState<TimeRemaining>(() => calculateTimeRemaining(countdownTarget(phaseNow())));

  // Live Timer Tick Effect
  useEffect(() => {
    const timer = setInterval(() => {
      const p = phaseNow();
      setPhase(p);
      setTimeLeft(calculateTimeRemaining(countdownTarget(p)));
    }, 1000);

    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fetch dynamic leaderboard from Supabase filtered by Active Season
  const fetchLeaderboard = useCallback(async () => {
    if (!supabase) {
      setLeaderboardLoading(false);
      return;
    }
    setLeaderboardLoading(true);
    const { data, error } = await supabase
      .from('catches')
      .select(`
        id,
        species,
        weight_kg,
        depth_m,
        caught_at, 
        profiles (
          display_name,
          state,
          avatar_url
        )
      `)
      .gte('caught_at', phase === 'test' ? TEST_START : SEASON_START)
      .lte('caught_at', SEASON_END)
      .order('weight_kg', { ascending: false })
      .limit(10);

    if (error) {
      console.error("Error fetching leaderboard:", {
        message: error.message,
        details: error.details,
        hint: error.hint
      });
    } else if (data) {
      setLeaderboard(data as unknown as LeaderboardEntry[]);
    }
    setLeaderboardLoading(false);
  }, [phase, TEST_START, SEASON_START, SEASON_END]);

  useEffect(() => {
    fetchLeaderboard();
  }, [fetchLeaderboard]);

  // Supabase reports the starting session (INITIAL_SESSION) and every sign-in or
  // sign-out after it through this one listener, so there is no separate getSession
  // call. Its docs warn against awaiting other Supabase calls inside the callback (it
  // can deadlock the auth client and leave the page on "Checking session…"), so the
  // profile check runs just after it instead.
  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return;
    }

    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'TOKEN_REFRESHED') return;
      const nextUser = session?.user ?? null;
      setUser(nextUser);

      if (!nextUser) {
        setHasProfile(false);
        setProfile(null);
        setShowOnboarding(false);
        setAuthLoading(false);
        return;
      }

      setTimeout(() => {
        checkProfile(nextUser.id).finally(() => setAuthLoading(false));
      }, 0);
    });

    return () => { authListener.subscription.unsubscribe(); };
  }, []);

  const checkProfile = async (userId: string) => {
    if (!supabase) return;
    // Only the fields the game uses; profiles are publicly readable for the leaderboard.
    const { data, error } = await supabase
      .from('profiles')
      .select('display_name, state, gender, avatar_url')
      .eq('id', userId)
      .maybeSingle();

    if (error) {
      // Don't mistake a failed lookup for a missing profile and ask them to make one.
      console.error(`Error loading profile: ${error.message}`, { code: error.code });
      setAuthError('err.profileLoad');
      return;
    }

    if (data) {
      setProfile({
        displayName: data.display_name ?? '',
        state: data.state ?? '',
        gender: data.gender ?? '',
        avatarUrl: data.avatar_url ?? '',
      });
      setHasProfile(true);
      setShowOnboarding(false);
    } else {
      setProfile(null);
      setHasProfile(false);
      setShowOnboarding(true);
    }
  };

  const handleGoogleLogin = async () => {
    if (!supabase) return;
    setAuthError('');
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/game`,
      }
    });
    if (error) {
      console.error(`Error starting Google sign-in: ${error.message}`, { code: error.code });
      setAuthError('err.signIn');
    }
  };

  const handleLogout = async () => {
    if (!supabase) return;
    setAuthError('');
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.error(`Error signing out: ${error.message}`, { code: error.code });
      setAuthError('err.logout');
      return;
    }
    setUser(null);
    setHasProfile(false);
    setProfile(null);
  };

  // Resolves false on failure so the profile form can show an error and stay open.
  const handleCompleteProfile = async (profileData: ProfileFields): Promise<boolean> => {
    if (!user || !supabase) return false;

    // The email is deliberately not stored here: profiles are publicly readable for
    // the leaderboard, and Supabase already keeps each player's email privately with
    // their login. Gender is optional.
    const fields = {
      display_name: profileData.displayName,
      state: profileData.state,
      gender: profileData.gender || 'Prefer not to say',
      avatar_url: profileData.avatarUrl,
    };

    // Editing updates the existing row. An upsert is an insert underneath, so it is
    // checked against insert-only rules (such as a required email) even when the
    // profile already exists; an update only touches the fields that changed.
    const { error } = hasProfile
      ? await supabase.from('profiles').update(fields).eq('id', user.id)
      : await supabase.from('profiles').insert([{ id: user.id, ...fields }]);

    if (error) {
      // Supabase's error object logs as {} on its own, so spell out the useful parts.
      console.error(`Error saving profile: ${error.message}`, {
        code: error.code,
        details: error.details,
        hint: error.hint,
      });
      return false;
    }

    setProfile(profileData);
    setHasProfile(true);
    setShowOnboarding(false);
    fetchLeaderboard();
    return true;
  };

  // Post a catch held over from before the Google redirect, once the player is
  // signed in and has a profile.
  useEffect(() => {
    if (!supabase || !user || !hasProfile) return;

    let pending: { species: string; weight_kg: number; depth_m: number } | null = null;
    try {
      const stored = sessionStorage.getItem(PENDING_CATCH_KEY);
      sessionStorage.removeItem(PENDING_CATCH_KEY);
      pending = stored ? JSON.parse(stored) : null;
    } catch {
      pending = null;
    }
    if (!pending) return;

    supabase
      .from('catches')
      .insert([{ profile_id: user.id, species: pending.species, weight_kg: pending.weight_kg, depth_m: pending.depth_m }])
      .then(({ error }) => {
        if (error) {
          console.error(`Error posting held catch: ${error.message}`, { code: error.code });
          setAuthError('err.heldCatch');
        } else {
          setAuthNotice('notice.heldCatch');
          fetchLeaderboard();
        }
      });
  }, [user, hasProfile, fetchLeaderboard]);

  const scrollToGame = () => {
    gameRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  // The podium shows the top three; the scrolling ribbon carries the rest.
  const rest = leaderboard.slice(3);
  const repeats = rest.length > 0 ? Math.max(1, Math.ceil(6 / rest.length)) : 0;
  const loop = repeats > 0 ? Array.from({ length: repeats }).flatMap(() => rest) : [];
  const marqueeSeconds = Math.max(18, loop.length * 4.5);

  return (
    <main className="bg-[#05070A] min-h-screen text-[#E6EDF3] selection:bg-[#4DD0E1] selection:text-[#05070A]">
      
      <style>{`
        @keyframes fsMarquee { from { transform: translate3d(0,0,0); } to { transform: translate3d(-50%,0,0); } }
        .fs-marquee { mask-image: linear-gradient(90deg, transparent, #000 6%, #000 94%, transparent);
                      -webkit-mask-image: linear-gradient(90deg, transparent, #000 6%, #000 94%, transparent); }
        .fs-marquee-track { display: flex; width: max-content; animation-name: fsMarquee; animation-timing-function: linear; animation-iteration-count: infinite; }
        .fs-marquee:hover .fs-marquee-track, .fs-marquee:focus-within .fs-marquee-track { animation-play-state: paused; }
        @media (prefers-reduced-motion: reduce) {
          .fs-marquee { overflow-x: auto; mask-image: none; -webkit-mask-image: none; }
          .fs-marquee-track { animation: none; }
        }
      `}</style>

      {/* CHANGED: Passed onCancel prop so users can close the modal without saving */}
      {showOnboarding && (
        <OnboardingModal
          onSubmit={handleCompleteProfile}
          onCancel={() => setShowOnboarding(false)}
          initial={profile}
          mode={hasProfile ? 'edit' : 'create'}
        />
      )}

      {/* --- HERO --- (the site navigation floats above, so no separate back link) */}
      <section className="relative h-[540px] max-h-[80dvh] w-full flex items-center justify-center overflow-hidden">
        <img src={gameHeroData.image} alt="" className="absolute inset-0 w-full h-full object-cover scale-105" />
        <div className="absolute inset-0 bg-[#05070A]/40 mix-blend-multiply"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-[#05070A] via-[#05070A]/60 to-transparent"></div>

        <div className="relative z-10 max-w-3xl mx-auto px-6 text-center mt-16 flex flex-col items-center">
          <LanguageToggle className="mb-5" />
          <span className="mb-4 inline-flex items-center rounded-full border border-tuna/70 bg-[#05070A]/85 px-4 py-1.5 text-sm md:text-base font-bold tracking-widest uppercase text-tuna-on-dark shadow-lg backdrop-blur-md">
            {t('hero.subtitle')}
          </span>
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight uppercase text-white drop-shadow-2xl leading-[0.95] text-balance">
            {gameHeroData.title}
          </h1>
          <p className="mt-4 text-sm font-bold uppercase tracking-widest text-[#B8C4D0] drop-shadow-md">
            {t('hero.tagline')}
          </p>
          <button
            type="button"
            onClick={scrollToGame}
            className="btn-primary group mt-8 inline-flex items-center gap-3 px-8 py-4 rounded-[1.5rem] font-bold text-sm tracking-widest uppercase shadow-2xl"
          >
            <span>{t('playNow')}</span>
            <span aria-hidden="true" className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:translate-y-1">↓</span>
          </button>
        </div>
      </section>

      {/* --- 4. GAME SECTION --- */}
      <section ref={gameRef} className="relative w-full border-t border-[#1C2733] py-6 md:py-10 desk:pt-27">
        <FishingSimulator
          onCatchSaved={fetchLeaderboard}
          account={{
            supabase,
            user,
            checking: authLoading,
            hasProfile,
            profile,
            message: authError ? { key: authError, bad: true } : authNotice ? { key: authNotice, bad: false } : null,
            onLogin: handleGoogleLogin,
            onLogout: handleLogout,
            onSaveProfile: handleCompleteProfile,
            ranking: leaderboard,
            rankingLoading: leaderboardLoading,
            testing: phase === 'test',
            timeLeft,
          }}
        />
      </section>

      {/* --- LEADERBOARD WITH SEASONAL TIMER (below the game, so players start sooner) --- */}
      <section className="relative bg-[#05070A] py-10 md:py-12 px-4 md:px-6 z-20 border-t border-[#1C2733]">
        <div className="max-w-5xl mx-auto">

          {/* Header Row: Title & Countdown */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3 px-1">
            <div>
              <div className="flex items-center gap-2">
                <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#3DDC97] fs-blink"></span>
                <h2 className="text-sm font-bold text-[#4DD0E1] uppercase tracking-widest">
                  {phase === 'test' ? t('lb.titleTest') : t('lb.title')}
                </h2>
                {phase === 'test' && (
                  <span className="border border-[#FFB020] px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-[#FFB020]">
                    {t('lb.testChip')}
                  </span>
                )}
              </div>
              <p className="text-xs text-[#7C8B9C] uppercase tracking-widest mt-1">
                {phase === 'test' ? t('lb.datesTest') : t('lb.dates')}
              </p>
            </div>

            {/* Countdown Badge */}
            <div className="bg-[#0D141B] border border-[#1C2733] px-3.5 py-2 rounded flex items-center gap-2 self-start sm:self-auto">
              <span className="text-xs uppercase font-bold text-[#FFB020] tracking-widest">
                {phase === 'test' ? t('lb.startsIn') : t('lb.endsIn')}
              </span>
              {timeLeft.isEnded ? (
                <span className="fs-num text-xs font-bold text-[#FF3B47] uppercase tracking-wider">
                  {t('lb.concluded')}
                </span>
              ) : (
                <span className="fs-num text-sm font-bold text-[#E6EDF3] tracking-tight">
                  {t('lb.countdown', { d: timeLeft.days, h: String(timeLeft.hours).padStart(2, '0'), m: String(timeLeft.minutes).padStart(2, '0'), s: String(timeLeft.seconds).padStart(2, '0') })}
                </span>
              )}
            </div>
          </div>

          <p className="px-1 mb-5 text-xs text-[#7C8B9C] leading-relaxed">
            {phase === 'test' ? t('lb.rulesTest') : t('lb.rules')}
          </p>

          <div className="border border-[#1C2733] bg-[#0A1017] rounded-lg overflow-hidden">
            {!SCORES_ONLINE ? (
              <div className="p-6 text-center text-[#7C8B9C] text-xs font-bold uppercase tracking-widest">{t('lb.offline')}</div>
            ) : leaderboardLoading ? (
              <div className="p-6 text-center text-[#7C8B9C] text-xs font-bold uppercase tracking-widest">{t('lb.loading')}</div>
            ) : leaderboard.length === 0 ? (
              <div className="px-6 py-10 text-center flex flex-col items-center gap-3">
                <p className="text-sm font-bold uppercase tracking-widest text-[#E6EDF3]">{phase === 'test' ? t('lb.emptyTitleTest') : t('lb.emptyTitle')}</p>
                <p className="text-sm text-[#7C8B9C] max-w-sm">{phase === 'test' ? t('lb.emptyBodyTest') : t('lb.emptyBody')}</p>
                <button
                  type="button"
                  onClick={scrollToGame}
                  className="btn-primary mt-2 inline-flex min-h-[44px] items-center gap-2 px-6 rounded font-bold text-xs tracking-widest uppercase"
                >
                  {t('playNow')} <span aria-hidden="true">↑</span>
                </button>
              </div>
            ) : (
              <>
                {/* Podium: the top three at a glance */}
                <ol aria-label={t('lb.top3')} className="grid grid-cols-1 sm:grid-cols-3 gap-px bg-[#1C2733]">
                  {leaderboard.slice(0, 3).map((entry, i) => (
                    <PodiumCard key={entry.id} entry={entry} rank={i + 1} />
                  ))}
                </ol>
                {rest.length > 0 && (
                  <div className="fs-marquee relative overflow-hidden border-t border-[#1C2733]">
                    <div className="fs-marquee-track" style={{ animationDuration: `${marqueeSeconds}s` }}>
                      {[...loop, ...loop].map((entry, i) => (
                        <RankCard
                          key={`${entry.id}-${i}`}
                          entry={entry}
                          rank={(i % rest.length) + 4}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}

            {(authError || authNotice) && (
              <p
                role="status"
                className={`px-5 py-2 border-t border-[#1C2733] text-xs font-bold uppercase tracking-widest text-center sm:text-left ${
                  authError ? 'text-[#FF3B47]' : 'text-[#3DDC97]'
                }`}
              >
                {authError ? t(authError) : authNotice ? t(authNotice) : ''}
              </p>
            )}
            <div className="px-5 py-4 bg-[#0D141B] border-t border-[#1C2733] flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
              {!SCORES_ONLINE ? (
                <p className="text-[#7C8B9C] text-xs uppercase tracking-widest">{t('auth.guest')}</p>
              ) : authLoading ? (
                <p className="text-[#7C8B9C] text-xs uppercase tracking-widest">{t('auth.checking')}</p>
              ) : user && hasProfile ? (
                <>
                  <p className="text-[#3DDC97] text-xs font-bold tracking-widest uppercase">{t('auth.signedIn')}</p>
                  <div className="flex items-center gap-3">
                    <button type="button" onClick={() => setShowOnboarding(true)} className="inline-flex min-h-[44px] items-center justify-center gap-2 border border-[#1C2733] bg-[#111A22] px-4 rounded text-xs tracking-widest uppercase font-bold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4DD0E1] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D141B] text-[#E6EDF3] hover:bg-[#1C2733]">
                      {t('auth.editProfile')}
                    </button>
                    <button type="button" onClick={handleLogout} className="inline-flex min-h-[44px] items-center justify-center gap-2 border border-[#1C2733] bg-[#111A22] px-4 rounded text-xs tracking-widest uppercase font-bold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4DD0E1] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D141B] text-[#FF3B47] border-[#FF3B47]/30 hover:bg-[#FF3B47]/10">
                      {t('auth.logout')}
                    </button>
                  </div>
                </>
              ) : user ? (
                <>
                  <p className="text-[#FFB020] text-xs font-bold tracking-widest uppercase">{t('auth.needProfile')}</p>
                  <div className="flex items-center gap-3">
                    <button type="button" onClick={() => setShowOnboarding(true)} className="inline-flex min-h-[44px] items-center justify-center gap-2 border border-[#1C2733] bg-[#111A22] px-4 rounded text-xs tracking-widest uppercase font-bold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4DD0E1] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D141B] text-[#E6EDF3] hover:bg-[#1C2733]">
                      {t('auth.completeProfile')}
                    </button>
                    <button type="button" onClick={handleLogout} className="inline-flex min-h-[44px] items-center justify-center gap-2 border border-[#1C2733] bg-[#111A22] px-4 rounded text-xs tracking-widest uppercase font-bold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4DD0E1] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D141B] text-[#FF3B47] border-[#FF3B47]/30 hover:bg-[#FF3B47]/10">
                      {t('auth.logout')}
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <p className="text-[#B8C4D0] text-sm">{t('auth.wantName')}</p>
                  <button type="button" onClick={handleGoogleLogin} className="inline-flex min-h-[44px] items-center justify-center gap-2 border border-[#1C2733] bg-[#111A22] px-4 rounded text-xs tracking-widest uppercase font-bold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4DD0E1] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D141B] text-[#E6EDF3] hover:bg-[#1C2733] px-5">
                    <svg aria-hidden="true" viewBox="0 0 48 48" className="h-4 w-4 shrink-0"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.6-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.5z"/></svg>
                    {t('auth.google')}
                  </button>
                </>
              )}
            </div>

          </div>
        </div>
      </section>

      {/* --- ABOUT THE GAME --- */}
      <section className="relative bg-[#05070A] py-12 md:py-16 px-6 z-20 border-t border-[#1C2733]">
        <div className="max-w-3xl mx-auto text-center flex flex-col items-center">
          <h2 className="text-xl md:text-2xl font-serif text-white leading-tight mb-8">
            {t('about.title')}
          </h2>

          <dl className="grid grid-cols-3 gap-3 sm:gap-4 w-full mb-8">
            {[
              { value: String(FISH_SPECIES.length), label: t('about.species') },
              { value: '3', label: t('about.tides') },
              { value: 'S1', label: t('about.live') },
            ].map(({ value, label }) => (
              <div key={label} className="flex flex-col-reverse items-center justify-end gap-1.5 border border-[#1C2733] bg-[#0A1017] rounded-lg px-3 py-5 text-center">
                <dt className="text-xs uppercase tracking-widest text-[#7C8B9C]">{label}</dt>
                <dd className="fs-num text-2xl md:text-3xl font-bold text-[#E6EDF3]">{value}</dd>
              </div>
            ))}
          </dl>

          <p className="text-[#7C8B9C] text-base font-medium leading-relaxed">
            {t('about.body')}
          </p>

          <p className="mt-8 w-full border-t border-[#1C2733] pt-6 text-sm font-bold uppercase leading-relaxed tracking-widest text-[#E6EDF3]">
            {t('about.closing1')}
            <span className="block text-[#4DD0E1]">{t('about.closing2')}</span>
          </p>
        </div>
      </section>
      
    </main>
  );
}

// The page reads the language through context, so the provider wraps it.
export default function GamePage() {
  return (
    <GameLanguageProvider>
      <GamePageContent />
    </GameLanguageProvider>
  );
}
