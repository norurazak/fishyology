"use client";

import React, { useEffect, useRef, useState } from 'react';
import { useGameLanguage } from '@/components/game/GameLanguage';
import type { GameStringKey } from '@/lib/game-i18n';

// --- DATA: MALAYSIAN STATES ---
const MALAYSIA_STATES = [
  'Johor', 'Kedah', 'Kelantan', 'Melaka', 'Negeri Sembilan',
  'Pahang', 'Perak', 'Perlis', 'Pulau Pinang', 'Sabah',
  'Sarawak', 'Selangor', 'Terengganu', 'Kuala Lumpur',
  'Labuan', 'Putrajaya'
];

// --- DATA: AVATAR OPTIONS ---
// You can replace these URLs with your actual game assets
const AVATAR_OPTIONS = [
  { id: 'av1', url: 'https://api.dicebear.com/7.x/bottts/svg?seed=Angler1&backgroundColor=0D141B' },
  { id: 'av2', url: 'https://api.dicebear.com/7.x/bottts/svg?seed=Angler2&backgroundColor=0D141B' },
  { id: 'av3', url: 'https://api.dicebear.com/7.x/bottts/svg?seed=Angler3&backgroundColor=0D141B' },
  { id: 'av4', url: 'https://api.dicebear.com/7.x/bottts/svg?seed=Angler4&backgroundColor=0D141B' },
  { id: 'av5', url: 'https://api.dicebear.com/7.x/bottts/svg?seed=Angler5&backgroundColor=0D141B' },
  { id: 'av6', url: 'https://api.dicebear.com/7.x/bottts/svg?seed=Angler6&backgroundColor=0D141B' },
  { id: 'av7', url: 'https://api.dicebear.com/7.x/bottts/svg?seed=Angler7&backgroundColor=0D141B' },
  { id: 'av8', url: 'https://api.dicebear.com/7.x/bottts/svg?seed=Angler8&backgroundColor=0D141B' },
  { id: 'av9', url: 'https://api.dicebear.com/7.x/bottts/svg?seed=Angler9&backgroundColor=0D141B' },
  { id: 'av10', url: 'https://api.dicebear.com/7.x/bottts/svg?seed=Angler10&backgroundColor=0D141B' },
];

// Gender is optional: it isn't shown anywhere, so players aren't made to share it.
const GENDER_OPTIONS = ['Male', 'Female', 'Prefer not to say'];
// Saved in English so the database is the same in either language; shown translated.
const GENDER_LABEL: Record<string, GameStringKey> = { 'Male': 'pf.male', 'Female': 'pf.female', 'Prefer not to say': 'pf.na' };

const FOCUSABLE = 'button:not([disabled]), input, select, [tabindex]:not([tabindex="-1"])';
const FOCUS_RING = 'focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4DD0E1] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D141B]';

export interface ProfileFields {
  displayName: string;
  state: string;
  gender: string;
  avatarUrl: string;
}

interface OnboardingModalProps {
  /** Saves the profile; resolves false when the save failed so the form can say so. */
  onSubmit: (profileData: ProfileFields) => Promise<boolean>;
  /** Closes the modal without saving. Escape does the same when this is provided. */
  onCancel?: () => void;
  /** The saved profile, when editing, so the form opens with it filled in. */
  initial?: ProfileFields | null;
  mode?: 'create' | 'edit';
  /** Shows just the form, filling the space it's put in (the game window's Profile page). */
  inline?: boolean;
}

/** "a, b and c" for the save hint, with the language's own "and". */
function listWords(words: string[], and: string) {
  return words.length <= 1 ? words.join('') : `${words.slice(0, -1).join(', ')} ${and} ${words[words.length - 1]}`;
}

export default function OnboardingModal({ onSubmit, onCancel, initial, mode = 'create', inline = false }: OnboardingModalProps) {
  const { t } = useGameLanguage();
  const [displayName, setDisplayName] = useState(initial?.displayName ?? '');
  const [selectedState, setSelectedState] = useState(initial?.state ?? '');
  const [gender, setGender] = useState(initial?.gender ?? '');
  const [selectedAvatar, setSelectedAvatar] = useState<string>(initial?.avatarUrl ?? '');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  const dialogRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  // Held in a ref so a new onCancel from each parent render doesn't re-run the
  // focus effect below (which would keep pulling focus back to the name field).
  const cancelRef = useRef(onCancel);
  useEffect(() => {
    cancelRef.current = onCancel;
  }, [onCancel]);

  // The leaderboard shows name, state and avatar, so those are the required fields.
  const missing = [
    !displayName.trim() && t('pf.missName'),
    !selectedState && t('pf.missState'),
    !selectedAvatar && t('pf.missAvatar'),
  ].filter(Boolean) as string[];
  const isFormValid = missing.length === 0;

  // Dialog behaviour: focus the first field, keep Tab inside, Escape closes, and
  // focus returns to whatever opened it.
  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    nameRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && cancelRef.current) {
        cancelRef.current();
        return;
      }
      if (inline || event.key !== 'Tab' || !dialogRef.current) return;
      const focusable = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      previouslyFocused?.focus?.();
    };
  }, [inline]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid || saving) return;

    setSaving(true);
    setSaveError('');
    const saved = await onSubmit({
      displayName: displayName.trim(),
      state: selectedState,
      gender,
      avatarUrl: selectedAvatar
    });
    // On success the parent closes the modal; only a failure needs handling here.
    if (!saved) {
      setSaving(false);
      setSaveError(t('pf.saveError'));
    }
  };

  const labelClass = "font-sans text-[14px] font-semibold text-[#B8C4D0]";

  return (
    <div className={inline ? "select-text" : "fixed inset-0 z-[100] bg-[#05070A]/80 backdrop-blur-sm flex items-center justify-center p-4"}>

      {/* Modal Container */}
      <div
        ref={dialogRef}
        role={inline ? 'group' : 'dialog'}
        aria-modal={inline ? undefined : true}
        aria-labelledby="onboarding-title"
        className={`bg-[#0D141B] border border-[#1C2733] w-full rounded-[14px] overflow-hidden flex flex-col ${inline ? '' : 'max-w-md max-h-[90dvh] shadow-[0_30px_80px_rgba(0,0,0,0.8)]'}`}
      >

        {/* Header */}
        <div className="border-b border-[#1C2733] px-6 py-4 bg-[#0A1017]">
          <span className="font-sans text-[14px] font-semibold text-[#4DD0E1]">
            {mode === 'edit' ? t('pf.eyebrowEdit') : t('pf.eyebrowCreate')}
          </span>
          <h2 id="onboarding-title" className="text-2xl font-extrabold text-white tracking-tight mt-0.5">
            {mode === 'edit' ? t('pf.titleEdit') : t('pf.titleCreate')}
          </h2>
        </div>

        {/* Scrollable Form Body */}
        <div className="p-6 overflow-y-auto custom-scrollbar">
          <form id="onboarding-form" onSubmit={handleSubmit} className="flex flex-col gap-6">

            {/* Display Name Input */}
            <div className="flex flex-col gap-2">
              <label htmlFor="displayName" className={labelClass}>
                {t('pf.displayName')}
              </label>
              <input
                ref={nameRef}
                id="displayName"
                type="text"
                maxLength={15}
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder={t('pf.placeholder')}
                className="rounded-[10px] bg-[#111A22] border border-[#31414F] text-[#E6EDF3] px-4 py-3 outline-none focus:border-[#4DD0E1] transition-colors placeholder:text-[#7C8B9C]"
              />
            </div>

            {/* Gender Selection (optional) */}
            <div className="flex flex-col gap-2">
              <span id="gender-label" className={labelClass}>
                {t('pf.gender')} <span className="normal-case tracking-normal font-medium">{t('pf.optional')}</span>
              </span>
              <div role="group" aria-labelledby="gender-label" className="grid grid-cols-3 gap-3">
                {GENDER_OPTIONS.map((g) => (
                  <button
                    key={g}
                    type="button"
                    aria-pressed={gender === g}
                    onClick={() => setGender(gender === g ? '' : g)}
                    className={`rounded-[10px] py-3 px-2 border text-sm font-semibold transition-colors ${FOCUS_RING} ${
                      gender === g
                        ? 'bg-[#4DD0E1]/10 border-[#4DD0E1] text-[#4DD0E1]'
                        : 'bg-[#111A22] border-[#31414F] text-[#B8C4D0] hover:border-[#4A5A69]'
                    }`}
                  >
                    {t(GENDER_LABEL[g])}
                  </button>
                ))}
              </div>
            </div>

            {/* State Dropdown */}
            <div className="flex flex-col gap-2">
              <label htmlFor="state" className={labelClass}>
                {t('pf.state')}
              </label>
              <select
                id="state"
                required
                value={selectedState}
                onChange={(e) => setSelectedState(e.target.value)}
                className="rounded-[10px] bg-[#111A22] border border-[#31414F] text-[#E6EDF3] px-4 py-3 outline-none focus:border-[#4DD0E1] transition-colors appearance-none cursor-pointer"
              >
                <option value="" disabled>{t('pf.selectState')}</option>
                {MALAYSIA_STATES.map((state) => (
                  <option key={state} value={state}>{state}</option>
                ))}
              </select>
            </div>

            {/* Avatar Grid */}
            <div className="flex flex-col gap-2">
              <span id="avatar-label" className={labelClass}>
                {t('pf.avatar')}
              </span>
              <div role="group" aria-labelledby="avatar-label" className="grid grid-cols-5 gap-3">
                {AVATAR_OPTIONS.map((avatar, index) => (
                  <button
                    key={avatar.id}
                    type="button"
                    aria-label={t('pf.avatarN', { n: index + 1 })}
                    aria-pressed={selectedAvatar === avatar.url}
                    onClick={() => setSelectedAvatar(avatar.url)}
                    className={`relative aspect-square rounded-full overflow-hidden border-2 transition-all ${FOCUS_RING} ${
                      selectedAvatar === avatar.url
                        ? 'border-[#4DD0E1] scale-110 shadow-[0_0_15px_rgba(77,208,225,0.4)] z-10'
                        : 'border-transparent opacity-60 hover:opacity-100 hover:scale-105'
                    }`}
                  >
                    <img src={avatar.url} alt="" className="w-full h-full object-cover bg-[#1C2733]" />
                  </button>
                ))}
              </div>
            </div>

          </form>
        </div>

        {/* Footer / Action Buttons */}
        <div className="border-t border-[#1C2733] p-6 bg-[#0A1017] flex flex-col gap-3">
          {saveError ? (
            <p role="alert" className="text-xs font-bold text-[#FF3B47]">{saveError}</p>
          ) : !isFormValid ? (
            <p id="onboarding-hint" className="text-[13px] text-[#9AA9B8]">
              {t('pf.hint', { missing: listWords(missing, t('pf.and')) })}
            </p>
          ) : null}

          <div className="flex gap-3">
            {onCancel && (
              <button
                type="button"
                onClick={onCancel}
                className={`flex-1 rounded-[11px] py-3.5 text-[15px] font-bold transition-colors bg-[#111A22] text-[#B8C4D0] border border-[#1C2733] hover:text-[#E6EDF3] hover:bg-[#1C2733] ${FOCUS_RING}`}
              >
                {t('pf.cancel')}
              </button>
            )}

            <button
              type="submit"
              form="onboarding-form"
              disabled={!isFormValid || saving}
              aria-describedby={!isFormValid ? 'onboarding-hint' : undefined}
              className={`flex-1 rounded-[11px] py-3.5 text-[15px] font-bold transition-colors ${FOCUS_RING} ${
                isFormValid && !saving
                  ? 'bg-[#3DDC97] text-[#04120C] hover:bg-[#5BE8AC] cursor-pointer'
                  : 'bg-[#1C2733] text-[#7C8B9C] cursor-not-allowed'
              }`}
            >
              {saving ? t('pf.saving') : mode === 'edit' ? t('pf.saveChanges') : t('pf.saveProfile')}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
