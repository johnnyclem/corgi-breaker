interface OverlayProps {
  visible: boolean;
  title: string;
  subtitle: string;
  buttonText: string;
  onButtonClick: () => void;
}

export function Overlay({ visible, title, subtitle, buttonText, onButtonClick }: OverlayProps) {
  return (
    <div className={`overlay${visible ? '' : ' hidden'}`}>
      <div className="overlay-title">{title}</div>
      <div className="overlay-subtitle">{subtitle}</div>
      <button className="btn btn-primary" onClick={onButtonClick}>
        {buttonText}
      </button>
    </div>
  );
}
