interface SoundToggleProps {
  enabled: boolean;
  onToggle: () => void;
}

export function SoundToggle({ enabled, onToggle }: SoundToggleProps) {
  return (
    <button className="sound-toggle" onClick={onToggle}>
      {enabled ? 'Sound ON' : 'Sound OFF'}
    </button>
  );
}
