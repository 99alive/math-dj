import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { StoredAccount } from '../utils/useAccounts';

interface AccountSwitcherProps {
  accounts: StoredAccount[];
  activeId: string | null;
  onSwitch: (userId: string) => void;
  onAddAccount: () => void;
  onSignOutAccount: (userId: string) => void;
}

/**
 * A Gmail-style account switcher: shows the active account's avatar, and on click
 * reveals every other account currently signed in on this device (not signed out --
 * just not "active" right now), plus a way to add one more or sign one out.
 */
export default function AccountSwitcher({ accounts, activeId, onSwitch, onAddAccount, onSignOutAccount }: AccountSwitcherProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const active = accounts.find((a) => a.userId === activeId);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!active) return null;

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-16 h-16 rounded-full bg-leo-gold/20 ring-2 ring-leo-gold flex items-center justify-center overflow-hidden relative"
        title="Switch account"
      >
        {active.avatarUrl ? (
          <img src={active.avatarUrl} alt={active.displayName} className="w-full h-full object-cover" />
        ) : (
          <span className="font-display font-bold text-xl text-leo-gold">{active.displayName.charAt(0).toUpperCase()}</span>
        )}
        {accounts.length > 1 && (
          <span className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-cyan-400 text-midnight-900 text-[10px] font-display font-bold flex items-center justify-center ring-2 ring-midnight-900">
            {accounts.length}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.15 }}
            className="absolute left-0 top-full mt-2 w-72 rounded-2xl bg-midnight-800 ring-1 ring-white/10 shadow-2xl z-50 overflow-hidden"
          >
            <div className="p-2">
              {accounts.map((acc) => (
                <div
                  key={acc.userId}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2.5 ${
                    acc.userId === activeId ? 'bg-magenta-500/15 ring-1 ring-magenta-500/40' : 'hover:bg-midnight-700/60'
                  }`}
                >
                  <button
                    onClick={() => {
                      onSwitch(acc.userId);
                      setOpen(false);
                    }}
                    className="flex items-center gap-3 flex-1 text-left min-w-0"
                  >
                    <div className="w-9 h-9 rounded-full bg-leo-gold/20 ring-1 ring-leo-gold flex items-center justify-center overflow-hidden shrink-0">
                      {acc.avatarUrl ? (
                        <img src={acc.avatarUrl} alt={acc.displayName} className="w-full h-full object-cover" />
                      ) : (
                        <span className="font-display font-bold text-xs text-leo-gold">{acc.displayName.charAt(0).toUpperCase()}</span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="font-display font-bold text-cream text-sm truncate">{acc.displayName}</p>
                      <p className="text-cream/40 text-xs truncate">{acc.email || 'Local profile'}</p>
                    </div>
                  </button>
                  {acc.userId === activeId && <span className="text-cyan-300 text-xs font-display shrink-0">✓</span>}
                  <button
                    onClick={() => onSignOutAccount(acc.userId)}
                    className="text-cream/30 hover:text-cream/60 text-xs px-1 shrink-0"
                    title="Sign out this account"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
            <button
              onClick={() => {
                onAddAccount();
                setOpen(false);
              }}
              className="w-full text-left px-5 py-3 border-t border-white/10 text-cyan-300 hover:bg-midnight-700/60 font-display text-sm font-bold"
            >
              + Add another account
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
